const Joi = require('joi');
const bookCopyModel = require('../models/bookCopyModel');

const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required()
});

// GET one copy of a book
async function getCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const copy = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (!copy) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

// PUT: change one copy's rental rate
async function updateRate(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const updated = await bookCopyModel.updateRate(
      value.isbn,
      value.copyNo,
      req.body.rentalRate
    );
    if (!updated) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

// DELETE one copy of a book
async function deleteCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }

  try {
    const rowsAffected = await bookCopyModel.deleteCopy(value.isbn, value.copyNo);
    if (rowsAffected === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

// PUT: rent one copy
async function rentCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);

  if (error) {
    return res.status(400).json({
      error: error.details[0].message
    });
  }

  const isbn = value.isbn;
  const copyNo = value.copyNo;

  try {
    const available = await bookCopyModel.checkAvailable(isbn, copyNo);

    if (available === null) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (available === false) {
      return res.status(409).json({ error: 'Copy is already rented' });
    }

    await bookCopyModel.markRented(isbn, copyNo);

    res.status(200).json({
      ISBN: isbn,
      copyNo: copyNo,
      Status: 'M'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

// PUT: return one copy
async function returnCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);

  if (error) {
    return res.status(400).json({
      error: error.details[0].message
    });
  }

  const isbn = value.isbn;
  const copyNo = value.copyNo;

  try {
    const available = await bookCopyModel.checkAvailable(isbn, copyNo);

    if (available === null) {
      return res.status(404).json({ error: 'Not found' });
    }

    if (available === true) {
      return res.status(409).json({ error: 'Copy is not rented' });
    }

    await bookCopyModel.markReturned(isbn, copyNo);

    res.status(200).json({
      ISBN: isbn,
      copyNo: copyNo,
      Status: 'D'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  getCopy,
  updateRate,
  deleteCopy,
  rentCopy,
  returnCopy
};


