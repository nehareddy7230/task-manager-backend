import db from '../firebase/firebase.js';

// Get productivity score
export const getScore = async (req, res) => {
  try {
    const doc = await db.collection('meta').doc('score').get();

    if (!doc.exists) {
      return res.status(200).json({ score: 0 });
    }

    res.status(200).json({ score: doc.data().value });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch score' });
  }
};
