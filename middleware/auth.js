/* INSTRUCTION: setup authentication middleware here */
const jwt = require("jsonwebtoken");

const { getUserByEmail } = require("../controllers/auth");

// to check if the user is a valid user (control whether anyone who is calling the API is a valid logged in user)
const isValidUser = async (req, res, next) => {
  try {
    const { authorization = "" } = req.headers;
    // extract the token from the authorization header
    const token = authorization.replace("Bearer ", "");

    // verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // get the user data by email
    const user = await getUserByEmail(decoded.email);

    // verify if the user exists
    if (user) {
      // add the user data into the request
      req.user = user;
      // trigger the next function
      next();
    } else {
      // trigger error if not admin
      res.status(400).send({ error: "YOU SHALL NOT PASS" });
    }
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: "YOU SHALL NOT PASS" });
  }
};

module.exports = {
  isValidUser,
};
