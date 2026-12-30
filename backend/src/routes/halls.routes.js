
const express = require('express');

const router = express.Router();

// Initial accommodation options.
// This list can be updated when the group agrees on its final list.
const halls = [
    { id: 1, name: 'Africa Hall', type: 'hall' },
    { id: 2, name: 'Akuafo Hall', type: 'hall' },
    { id: 3, name: 'Casely-Hayford Hall', type: 'hall' },
    { id: 4, name: 'Independence Hall', type: 'hall' },
    { id: 5, name: 'Queen Elizabeth II Hall', type: 'hall' },
    { id: 6, name: 'Republic Hall', type: 'hall' },
    { id: 7, name: 'University Hall (Katanga)', type: 'hall' },
    { id: 8, name: 'Unity Hall', type: 'hall' },
    { id: 9, name: 'Other University Hostel', type: 'hostel' },
    { id: 10, name: 'Private Hostel', type: 'hostel' },
    { id: 11, name: 'Off-Campus Accommodation', type: 'hostel' }
];

router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        count: halls.length,
        data: halls
    });
});

module.exports = router;
