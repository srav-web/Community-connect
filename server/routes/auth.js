const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const router = express.Router()

const makeToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })

const sendAuth = (res, user, status = 200) =>
  res.status(status).json({
    token: makeToken(user),
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  })

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    }
    const exists = await User.findOne({ email: email.toLowerCase() })
    if (exists) return res.status(400).json({ message: 'Email already registered' })

    const hashed = await bcrypt.hash(password, 10)
    const user = await User.create({
      name,
      email,
      password: hashed,
      role: role === 'organizer' ? 'organizer' : 'volunteer',
    })
    sendAuth(res, user, 201)
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: (email || '').toLowerCase() })
    if (!user || !(await bcrypt.compare(password || '', user.password))) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }
    sendAuth(res, user)
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

module.exports = router
