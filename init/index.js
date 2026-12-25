
const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listing.js');


main()
    .then(() => console.log('connected to mongodb'))
    .catch(err => console.log(err));

async function main() {
    await mongoose.connect('mongodb://127.0.0.1:27017/residia');
}

const initDB = async () => {
    await Listing.deleteMany({});
    initData.data= initData.data.map((obj)=>({...obj, owner: "6b2292598dae245eb3baccd6"}))
    await Listing.insertMany(initData.data);
    console.log("Database initialized with sample data");
};

initDB();
