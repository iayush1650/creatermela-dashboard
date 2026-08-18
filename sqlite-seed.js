const Database = require('better-sqlite3');
const db = new Database('./dev.db');

const dummyData = [
  { creator: { id: 'c8', name: 'Kabir Singh', niche: 'Music', followerCount: 1500000 }, deal: { id: 'd8', brandName: 'Spotify', dealValue: 400000, status: 'Confirmed' } },
  { creator: { id: 'c9', name: 'Neha Art', niche: 'Art', followerCount: 300000 }, deal: { id: 'd9', brandName: 'Camelin', dealValue: 50000, status: 'Paid' } }
];

const insertCreator = db.prepare('INSERT INTO Creator (id, name, niche, followerCount, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)');
const insertDeal = db.prepare('INSERT INTO Deal (id, brandName, dealValue, status, creatorId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)');

const nowStr = new Date().toISOString();

for (const item of dummyData) {
  try {
    insertCreator.run(item.creator.id, item.creator.name, item.creator.niche, item.creator.followerCount, nowStr, nowStr);
    insertDeal.run(item.deal.id, item.deal.brandName, item.deal.dealValue, item.deal.status, item.creator.id, nowStr, nowStr);
    console.log('Added ' + item.creator.name);
  } catch (err) {
    console.error(err.message);
  }
}
db.close();
