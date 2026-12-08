const express = require('express')
const Project = require('../models/Project')
const { protect, requireRole } = require('../middleware/auth')

const router = express.Router()

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// List all projects with search + filters
router.get('/', async (req, res) => {
  try {
    const { search, category, location } = req.query
    const filter = {}
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i')
      filter.$or = [{ title: rx }, { description: rx }]
    }
    if (category) filter.category = category
    if (location) filter.location = new RegExp(escapeRegex(location), 'i')
    const projects = await Project.find(filter).sort({ date: 1 })
    res.json(projects)
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

// Organizer's own projects (must be before /:id)
router.get('/mine', protect, requireRole('organizer'), async (req, res) => {
  try {
    const projects = await Project.find({ organizer: req.user.id }).sort({ createdAt: -1 })
    res.json(projects)
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

// One project
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
    if (!project) return res.status(404).json({ message: 'Project not found' })
    res.json(project)
  } catch {
    res.status(404).json({ message: 'Project not found' })
  }
})

// Create (organizer only)
router.post('/', protect, requireRole('organizer'), async (req, res) => {
  try {
    const { title, description, category, location, date } = req.body
    if (!title || !description || !category || !location || !date) {
      return res.status(400).json({ message: 'All fields are required' })
    }
    const project = await Project.create({
      title, description, category, location, date, organizer: req.user.id,
    })
    res.status(201).json(project)
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

// Edit (organizer who owns it)
router.put('/:id', protect, requireRole('organizer'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
    if (!project) return res.status(404).json({ message: 'Project not found' })
    if (String(project.organizer) !== req.user.id) {
      return res.status(403).json({ message: 'You can only edit your own projects' })
    }
    const { title, description, category, location, date } = req.body
    Object.assign(project, { title, description, category, location, date })
    await project.save()
    res.json(project)
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

// Delete (organizer who owns it)
router.delete('/:id', protect, requireRole('organizer'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
    if (!project) return res.status(404).json({ message: 'Project not found' })
    if (String(project.organizer) !== req.user.id) {
      return res.status(403).json({ message: 'You can only delete your own projects' })
    }
    await project.deleteOne()
    res.json({ message: 'Project deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

// Volunteer joins
router.post('/:id/join', protect, requireRole('volunteer'), async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { volunteers: req.user.id } },
      { new: true }
    )
    if (!project) return res.status(404).json({ message: 'Project not found' })
    res.json(project)
  } catch (err) {
    res.status(500).json({ message: 'Server error: ' + err.message })
  }
})

module.exports = router
