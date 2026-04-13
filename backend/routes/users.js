const express = require("express");
const router = express.Router();

// simple test route
router.get("/", (req, res) => {
  res.json({ msg: "User route working" });
});

module.exports = router;