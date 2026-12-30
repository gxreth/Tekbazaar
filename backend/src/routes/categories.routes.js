
const express = require('express');

const router = express.Router();

const categories = [
    { id: 1, name: 'Food and Groceries', slug: 'food-groceries' },
    { id: 2, name: 'Clothing and Fashion', slug: 'clothing-fashion' },
    { id: 3, name: 'Books and Textbooks', slug: 'books-textbooks' },
    { id: 4, name: 'Electronics', slug: 'electronics' },
    { id: 5, name: 'Phones and Accessories', slug: 'phones-accessories' },
    { id: 6, name: 'Beauty and Personal Care', slug: 'beauty-personal-care' },
    { id: 7, name: 'Printing and Stationery', slug: 'printing-stationery' },
    { id: 8, name: 'Home and Living', slug: 'home-living' },
    { id: 9, name: 'Sports and Fitness', slug: 'sports-fitness' },
    { id: 10, name: 'Services', slug: 'services' },
    { id: 11, name: 'Other', slug: 'other' }
];

router.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        count: categories.length,
        data: categories
    });
});

module.exports = router;
