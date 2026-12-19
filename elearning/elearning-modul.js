(function (global) {
  "use strict";

  function hitungRataNilai(nilaiList) {
    if (!Array.isArray(nilaiList) || nilaiList.length === 0) return 0;
    var total = nilaiList.reduce(function (acc, n) { return acc + Number(n || 0); }, 0);
    return Math.round((total / nilaiList.length) * 100) / 100;
  }

  function arsipkanAlumni(siswa) {
    return {
      nis: siswa.nis,
      nama: siswa.nama,
      tahun_lulus: siswa.tahun_lulus,
      status: "ALUMNI",
      grup_alumni_semua: "alumni-smk-apapun",
      grup_angkatan: "alumni-" + siswa.tahun_lulus,
      tugas_diarsipkan: true
    };
  }

  global.ElearningHelper = {
    hitungRataNilai: hitungRataNilai,
    arsipkanAlumni: arsipkanAlumni
  };
})(window);