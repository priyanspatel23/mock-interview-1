const M = require('../models/m');
const { validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');

function fullPath(img) {
  if (!img) return null;
  const rel = img.startsWith('/') ? img.slice(1) : img;
  return path.join(__dirname, '..', 'public', rel);
}

exports.index = async (r, s) => {
  try {
    const q = r.query.q ? r.query.q.trim() : '';
    const p = parseInt(r.query.page) > 0 ? parseInt(r.query.page) : 1;
    const lim = [5,10,15].includes(parseInt(r.query.limit)) ? parseInt(r.query.limit) : 5;

    const f = { status: true };
    if (q) {
      const re = new RegExp(q, 'i');
      f.$or = [{ name: re }, { email: re }, { phone: re }];
    }

    const tot = await M.countDocuments(f);
    const pg = Math.ceil(tot / lim) || 1;
    const skip = (p - 1) * lim;

    const list = await M.find(f).sort({ created_date: -1 }).skip(skip).limit(lim);

    s.render('i', { list, q, page: p, pages: pg, limit: lim, total: tot });
  } catch (err) {
    console.error(err);
    s.status(500).send('Server Error');
  }
};

exports.add = (r, s) => {
  s.render('f', { contact: {}, errors: [] });
};

exports.save = async (r, s) => {
  const errors = validationResult(r);
  if (!errors.isEmpty()) {
    return s.render('f', { contact: r.body, errors: errors.array() });
  }

  try {
    const img = r.file ? '/uploads/' + r.file.filename : '';
    const doc = new M({
      name: r.body.name,
      email: r.body.email,
      phone: r.body.phone,
      image: img,
      status: r.body.status === 'on' || r.body.status === 'true'
    });
    await doc.save();
    s.redirect('/');
  } catch (err) {
    console.error(err);
    s.status(500).send('Server Error');
  }
};

exports.edit = async (r, s) => {
  try {
    const doc = await M.findById(r.params.id);
    if (!doc) return s.redirect('/');
    s.render('f', { contact: doc, errors: [] });
  } catch (err) {
    console.error(err);
    s.status(500).send('Server Error');
  }
};

exports.saveEdit = async (r, s) => {
  const errors = validationResult(r);
  if (!errors.isEmpty()) {
    r.body._id = r.params.id;
    return s.render('f', { contact: r.body, errors: errors.array() });
  }

  try {
    const doc = await M.findById(r.params.id);
    if (!doc) return s.redirect('/');

    if (r.file) {
      if (doc.image) {
        const oldPath = fullPath(doc.image);
        try {
          if (oldPath && fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        } catch (e) {
          console.warn('Failed to remove old image', oldPath, e.message);
        }
      }
      doc.image = '/uploads/' + r.file.filename;
    }

    doc.name = r.body.name;
    doc.email = r.body.email;
    doc.phone = r.body.phone;
    doc.status = r.body.status === 'on' || r.body.status === 'true';
    doc.updated_date = new Date().toISOString();
    await doc.save();
    s.redirect('/');
  } catch (err) {
    console.error(err);
    s.status(500).send('Server Error');
  }
};

exports.del = async (r, s) => {
  try {
    await M.findByIdAndUpdate(r.params.id, { status: false, updated_date: new Date().toISOString() });
    s.redirect('/');
  } catch (err) {
    console.error(err);
    s.status(500).send('Server Error');
  }
};

exports.delAll = async (r, s) => {
  try {
    const ids = Array.isArray(r.body.ids) ? r.body.ids : [r.body.ids].filter(Boolean);
    if (ids.length) {
      await M.updateMany({ _id: { $in: ids } }, { status: false, updated_date: new Date().toISOString() });
    }
    s.redirect('/');
  } catch (err) {
    console.error(err);
    s.status(500).send('Server Error');
  }
};
