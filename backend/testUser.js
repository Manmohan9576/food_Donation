require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Donation = require('./models/Donation');

async function test() {
  await mongoose.connect(process.env.MONGO_URI);
  const user = await User.findOne({ role: 'donor' });
  console.log("User location:", user?.location);
  
  if(user) {
    let locationToUse = undefined;
    if (user.location && user.location.coordinates && user.location.coordinates.length === 2) {
      locationToUse = user.location;
    }
    console.log("Location to use:", locationToUse);

    try {
        const donation = new Donation({
            title: "Test Food",
            quantity: "10",
            expiresIn: "Tomorrow",
            donor: user._id,
            location: locationToUse
        });
        await donation.validate();
        console.log("Validation passed");
    } catch(err) {
        console.error("Validation error:", err.errors ? Object.keys(err.errors).map(k => `${k}: ${err.errors[k].message}`) : err.message);
    }
  }
  process.exit();
}
test();
