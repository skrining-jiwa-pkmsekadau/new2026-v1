-- Jalankan sekali sesudah 09_receipt_skrining.sql, sebelum menerbitkan frontend.
BEGIN;

DO $$
BEGIN
  IF pg_get_function_result('public.simpan_skrining(jsonb)'::regprocedure) <> 'uuid'
     OR position('RETURNING submission_id INTO v_receipt' in
                 pg_get_functiondef('public.simpan_skrining(jsonb)'::regprocedure)) = 0 THEN
    RAISE EXCEPTION 'Terapkan migrasi 09 sebelum migrasi 11';
  END IF;
END;
$$;

DROP FUNCTION public.cek_riwayat_nik(text);

-- Hanya pemilik migrasi dapat menjalankan penulis lama di balik RPC publik.
CREATE SCHEMA skrining_internal;
REVOKE ALL ON SCHEMA skrining_internal FROM PUBLIC, anon, authenticated;
ALTER FUNCTION public.simpan_skrining(jsonb) SET SCHEMA skrining_internal;
REVOKE ALL ON FUNCTION skrining_internal.simpan_skrining(jsonb)
  FROM PUBLIC, anon, authenticated;

-- Bukti pengiriman berlaku juga untuk pengiriman dalam masa jeda. Simpan
-- sidik payload untuk retry, tanpa menyalin identitas atau jawaban pasien.
CREATE TABLE skrining_internal.penerimaan (
  submission_id uuid PRIMARY KEY,
  sidik bytea NOT NULL
);
REVOKE ALL ON skrining_internal.penerimaan FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.simpan_skrining(payload_data jsonb)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, pg_temp
AS $$
DECLARE
  id_kirim uuid;
  nik_pasien text := payload_data->>'nik';
  hari date := (statement_timestamp() AT TIME ZONE 'Asia/Pontianak')::date;
  lahir date;
  umur integer;
  consent timestamptz;
  instr text := payload_data->>'instrumen';
  ids text[];
  jawaban jsonb := payload_data->'jawaban';
  item jsonb;
  maks integer;
  nilai integer;
  posisi integer;
  kolom text;
  sidik_baru bytea := sha256(convert_to(payload_data::text, 'UTF8'));
  sidik_lama bytea;
BEGIN
  id_kirim := (payload_data->>'submission_id')::uuid;
  IF id_kirim IS NULL OR octet_length(payload_data::text) > 32768 THEN
    RAISE EXCEPTION 'Pengiriman tidak valid';
  END IF;
  INSERT INTO skrining_internal.penerimaan VALUES (id_kirim, sidik_baru)
    ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN
    SELECT p.sidik INTO STRICT sidik_lama FROM skrining_internal.penerimaan p
      WHERE p.submission_id = id_kirim;
    IF sidik_lama <> sidik_baru THEN RAISE EXCEPTION 'Pengiriman tidak cocok'; END IF;
    RETURN id_kirim;
  END IF;

  lahir := (payload_data->>'tanggal_lahir')::date;
  umur := extract(year FROM age(hari, lahir));
  consent := (payload_data->>'consent_at')::timestamptz;
  IF jsonb_typeof(payload_data->'nik') IS DISTINCT FROM 'string'
     OR nik_pasien !~ '^[0-9]{16}$'
     OR (payload_data->>'tanggal_lahir' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') IS NOT TRUE
     OR umur IS NULL OR umur < 7
     OR (payload_data->>'jenis_kelamin' IN ('L','P')) IS NOT TRUE
     OR jsonb_typeof(payload_data->'is_hamil_nifas') IS DISTINCT FROM 'boolean'
     OR (payload_data->'is_hamil_nifas' = 'true'::jsonb
         AND (umur < 13 OR payload_data->>'jenis_kelamin' <> 'P')) THEN
    RAISE EXCEPTION 'Identitas tidak valid';
  END IF;

  FOREACH kolom IN ARRAY ARRAY['nama_lengkap','nomor_hp','alamat','kecamatan','desa',
                               'pendidikan','pekerjaan','tempat_skrining'] LOOP
    IF jsonb_typeof(payload_data->kolom) IS DISTINCT FROM 'string'
       OR length(btrim(payload_data->>kolom)) NOT BETWEEN 1 AND 512
       OR length(payload_data->>kolom) > 512 THEN
      RAISE EXCEPTION 'Identitas tidak valid';
    END IF;
  END LOOP;
  IF (payload_data ? 'nama_sekolah' AND jsonb_typeof(payload_data->'nama_sekolah') NOT IN ('string','null'))
     OR length(payload_data->>'nama_sekolah') > 512 OR
     (payload_data->>'pekerjaan' IN ('Pelajar', 'Mahasiswa')
      AND nullif(btrim(payload_data->>'nama_sekolah'), '') IS NULL) THEN
    RAISE EXCEPTION 'Identitas tidak valid';
  END IF;

  IF payload_data->'consent_version' IS DISTINCT FROM '"1.0"'::jsonb
     OR consent IS NULL OR NOT isfinite(consent) OR consent > statement_timestamp()
     OR (payload_data->>'consent_at' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T') IS NOT TRUE
     OR consent::date < lahir
     OR jsonb_typeof(payload_data->'consent_wali') IS DISTINCT FROM 'boolean'
     OR (umur < 18 AND payload_data->'consent_wali' <> 'true'::jsonb) THEN
    RAISE EXCEPTION 'Persetujuan tidak valid';
  END IF;

  IF instr IS DISTINCT FROM (CASE WHEN payload_data->'is_hamil_nifas' = 'true'::jsonb THEN 'EPDS'
                             WHEN umur < 10 THEN 'MMYS_ANAK' WHEN umur < 18 THEN 'MMYS_REMAJA'
                             ELSE 'PHQ4' END) THEN
    RAISE EXCEPTION 'Instrumen tidak sesuai';
  END IF;
  ids := CASE instr WHEN 'PHQ4' THEN ARRAY['PHQ1','PHQ2','GAD1','GAD2']
           WHEN 'EPDS' THEN ARRAY['E1','E2','E3','E4','E5','E6','E7','E8','E9','E10']
           ELSE ARRAY['A1','A2','A3','B1','B2','B3'] END;
  maks := CASE WHEN instr IN ('PHQ4','EPDS') THEN 3 ELSE 1 END;
  IF jsonb_typeof(jawaban) IS DISTINCT FROM 'array' OR jsonb_array_length(jawaban) <> cardinality(ids) THEN
    RAISE EXCEPTION 'Jawaban tidak lengkap';
  END IF;
  FOR i IN 1..cardinality(ids) LOOP
    item := jawaban->(i-1);
    IF (item - ARRAY['id','value','optionIndex']) IS DISTINCT FROM '{}'::jsonb
       OR item->>'id' IS DISTINCT FROM ids[i] OR jsonb_typeof(item->'value') IS DISTINCT FROM 'number'
       OR item->>'value' !~ '^[0-3]$' THEN
      RAISE EXCEPTION 'Jawaban tidak valid';
    END IF;
    nilai := (item->>'value')::int;
    posisi := CASE WHEN maks = 1 OR (instr = 'EPDS' AND i NOT IN (1,2,4))
                   THEN maks - nilai ELSE nilai END;
    IF nilai > maks OR item->'optionIndex' IS DISTINCT FROM to_jsonb(posisi) THEN
      RAISE EXCEPTION 'Pilihan jawaban tidak valid';
    END IF;
  END LOOP;

  -- Serialisasi per NIK. Gunakan tanggal server untuk menilai sekaligus
  -- menyimpan skrining. Tepat pada hari ke-90 pasien kembali memenuhi syarat.
  PERFORM pg_advisory_xact_lock(hashtextextended(nik_pasien, 0));
  -- Retry untuk kiriman yang telah tercatat sebelum migrasi.
  IF EXISTS (SELECT FROM public.screenings WHERE submission_id = id_kirim) THEN
    IF NOT EXISTS (SELECT FROM public.screenings WHERE submission_id = id_kirim
                   AND btrim(nik::text) = nik_pasien AND instrumen = instr
                   AND screenings.jawaban = payload_data->'jawaban') THEN
      RAISE EXCEPTION 'Pengiriman tidak cocok';
    END IF;
  ELSIF NOT EXISTS (SELECT FROM public.screenings WHERE btrim(nik::text) = nik_pasien
                    AND coalesce(is_valid, true) AND tanggal_skrining::date > hari - 90) THEN
    PERFORM skrining_internal.simpan_skrining(payload_data || jsonb_build_object(
      'usia', umur, 'tanggal_skrining', hari));
  END IF;
  RETURN id_kirim;
EXCEPTION
  WHEN data_exception OR raise_exception OR integrity_constraint_violation THEN
    RAISE EXCEPTION USING ERRCODE = '22023', MESSAGE = 'Pengiriman tidak dapat diproses.';
END;
$$;

REVOKE ALL ON FUNCTION public.simpan_skrining(jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.simpan_skrining(jsonb) TO anon, authenticated;
COMMIT;
