const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const c = require('../controllers/c');

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'public', 'uploads'));
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

const validate = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('phone').notEmpty().withMessage('Phone is required')
];

router.get('/', c.index);
router.get('/add', c.add);
router.post('/add', upload.single('image'), validate, c.save);
router.get('/edit/:id', c.edit);
router.put('/edit/:id', upload.single('image'), validate, c.saveEdit);
router.post('/delete/:id', c.del);
router.post('/delete-multiple', c.delAll);

module.exports = router;
