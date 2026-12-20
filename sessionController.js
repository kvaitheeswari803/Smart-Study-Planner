const StudySession = require('../models/StudySession');

// Only these fields can be set by the client (blocks mass-assignment of `user`)
const pickFields = (body) => {
  const allowed = ['subject', 'topic', 'studyDate', 'duration', 'reminderTime', 'status'];
  const data = {};
  allowed.forEach((key) => {
    if (body[key] !== undefined) data[key] = body[key];
  });
  return data;
};

// Every query includes `user: req.user._id` so users only ever touch their own data
const findOwned = (req) =>
  StudySession.findOne({ _id: req.params.id, user: req.user._id });

// GET /api/sessions            -> all my sessions
// GET /api/sessions?date=YYYY-MM-DD -> my sessions on that date
exports.getSessions = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };

    if (req.query.date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
        return res.status(400).json({ message: 'date must be in YYYY-MM-DD format' });
      }
      const start = new Date(`${req.query.date}T00:00:00.000Z`);
      const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
      filter.studyDate = { $gte: start, $lt: end };
    }
 const sessions = await StudySession.find(filter).sort({ studyDate: 1, reminderTime: 1 });
    res.json(sessions);
  } catch (err) {
    next(err);
  }
};

// GET /api/sessions/:id
exports.getSession = async (req, res, next) => {
  try {
    const session = await findOwned(req);
    if (!session) return res.status(404).json({ message: 'Session not found' });
    res.json(session);
  } catch (err) {
    next(err);
  }
};

// POST /api/sessions
exports.createSession = async (req, res, next) => {
  try {
    const session = await StudySession.create({ ...pickFields(req.body), user: req.user._id });
    res.status(201).json(session);
  } catch (err) {
    next(err);
  }
};
// PUT /api/sessions/:id
exports.updateSession = async (req, res, next) => {
  try {
    const session = await findOwned(req);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    session.set(pickFields(req.body));
    await session.save(); // save() runs the schema validators
    res.json(session);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/sessions/:id/status   body: { "status": "Completed" | "Pending" }
exports.updateStatus = async (req, res, next) => {
  try {
    const session = await findOwned(req);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    session.status = req.body.status;
    await session.save();
    res.json(session);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/sessions/:id
exports.deleteSession = async (req, res, next) => {
  try {
    const session = await findOwned(req);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    await session.deleteOne();
    res.json({ message: 'Session deleted' });
  } catch (err) {
    next(err);
  }
};