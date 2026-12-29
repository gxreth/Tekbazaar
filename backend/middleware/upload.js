const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const dir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(dir, { recursive: true });

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString('hex') + EXT[file.mimetype])
  }),
  limits: { fileSize: 3 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new Error('Only JPG, PNG or WebP photos are allowed'))
});

function uploadPhotos(req, res, next) {
  upload.array('photos', 5)(req, res, (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Each photo must be 3 MB or less' : err.message;
      return res.status(400).json({ error: msg, errors: { photos: msg } });
    }
    next();
  });
}

function removeFiles(urls) {
  urls.forEach((u) => fs.unlink(path.join(dir, path.basename(u)), () => {}));
}

module.exports = { uploadPhotos, removeFiles };