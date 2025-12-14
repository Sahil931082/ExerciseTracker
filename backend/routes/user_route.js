const router = require('express').Router();
let User = require('../models/user_model');

// ===== GET ALL USERS =====
router.route('/').get((req, res) => {
  User.find()
    .then(users => res.json(users))
    .catch(err => res.status(400).json('Error: ' + err));
});

// ===== ADD USER =====
router.route('/add').post((req, res) => {
  const username = req.body.username;

  const newUser = new User({ username });

  newUser.save()
    .then(() => res.json('User added successfully'))
    .catch(err => res.status(400).json('Error: ' + err));
});

// ===== UPDATE USER =====
router.route('/update/:id').put((req, res) => {
  User.findById(req.params.id)
    .then(user => {
      user.username = req.body.username;

      user.save()
        .then(() => res.json('User updated successfully'))
        .catch(err => res.status(400).json('Error: ' + err));
    })
    .catch(err => res.status(400).json('Error: ' + err));
});

// ===== DELETE USER =====
router.route('/delete/:id').delete((req, res) => {
  User.findByIdAndDelete(req.params.id)
    .then(() => res.json('User deleted successfully'))
    .catch(err => res.status(400).json('Error: ' + err));
});

module.exports = router;
