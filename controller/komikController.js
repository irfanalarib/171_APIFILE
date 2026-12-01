const db = require("../models");

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

async function getAll(req, res) {
  try {
    const komiks = await Komik.findAll({
      include: [
        {
          model: Penulis,
          as: "penulis",
          attributes: ["id", "nama", "email"]
        },
        {
          model: Genre,
          as: "genre",
          attributes: ["id", "nama", "deskripsi"],
          through: { attributes: [] }
        }
      ]
    });
    return res.status(200).json(komiks);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function create(req, res) {
  try {
    const { judul, sinopsis, tahun_terbit, penulis_id, genre_ids } = req.body;

    if (!judul || !sinopsis || !tahun_terbit || !penulis_id) {
      return res.status(400).json({
        message: "Judul, sinopsis, tahun_terbit, dan penulis_id wajib diisi."
      });
    }

    const penulis = await Penulis.findByPk(penulis_id);
    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    const gambar = req.file ? req.file.path.replace(/\\/g, "/") : null;

    const komik = await Komik.create({
      judul,
      sinopsis,
      tahun_terbit: Number(tahun_terbit),
      gambar,
      penulis_id: Number(penulis_id)
    });

    if (genre_ids) {
      let parsedGenreIds = genre_ids;
      if (typeof genre_ids === "string") {
        try {
          parsedGenreIds = JSON.parse(genre_ids);
        } catch {
          parsedGenreIds = genre_ids
            .split(",")
            .map((item) => Number(item.trim()))
            .filter(Boolean);
        }
      }

      if (Array.isArray(parsedGenreIds) && parsedGenreIds.length > 0) {
        const genres = await Genre.findAll({
          where: { id: parsedGenreIds }
        });
        await komik.setGenre(genres);
      }
    }

    const result = await Komik.findByPk(komik.id, {
      include: [
        {
          model: Penulis,
          as: "penulis",
          attributes: ["id", "nama", "email"]
        },
        {
          model: Genre,
          as: "genre",
          attributes: ["id", "nama", "deskripsi"],
          through: { attributes: [] }
        }
      ]
    });

    return res.status(201).json({
      message: "Komik berhasil ditambahkan.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { judul, sinopsis, tahun_terbit, penulis_id, genre_ids } = req.body;

    const komik = await Komik.findByPk(id);
    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    if (penulis_id) {
      const penulis = await Penulis.findByPk(penulis_id);
      if (!penulis) {
        return res.status(404).json({
          message: "Penulis tidak ditemukan."
        });
      }
    }

    const updatePayload = {
      judul: judul ?? komik.judul,
      sinopsis: sinopsis ?? komik.sinopsis,
      tahun_terbit: tahun_terbit ? Number(tahun_terbit) : komik.tahun_terbit,
      penulis_id: penulis_id ? Number(penulis_id) : komik.penulis_id
    };

    if (req.file) {
      updatePayload.gambar = req.file.path.replace(/\\/g, "/");
    }

    await komik.update(updatePayload);

    if (genre_ids !== undefined) {
      let parsedGenreIds = genre_ids;
      if (typeof genre_ids === "string") {
        try {
          parsedGenreIds = JSON.parse(genre_ids);
        } catch {
          parsedGenreIds = genre_ids
            .split(",")
            .map((item) => Number(item.trim()))
            .filter(Boolean);
        }
      }

      if (Array.isArray(parsedGenreIds)) {
        const genres = await Genre.findAll({
          where: { id: parsedGenreIds }
        });
        await komik.setGenre(genres);
      }
    }

    const result = await Komik.findByPk(id, {
      include: [
        {
          model: Penulis,
          as: "penulis",
          attributes: ["id", "nama", "email"]
        },
        {
          model: Genre,
          as: "genre",
          attributes: ["id", "nama", "deskripsi"],
          through: { attributes: [] }
        }
      ]
    });

    return res.status(200).json({
      message: "Komik berhasil diperbarui.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;
    const komik = await Komik.findByPk(id);
    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    await komik.destroy();
    return res.status(200).json({
      message: "Komik berhasil dihapus."
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  getAll,
  create,
  update,
  remove
};