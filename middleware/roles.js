/* 
  INSTRUCTION: setup the roles middleware here
*/
const jwt = require("jsonwebtoken");

const { getUserByEmail } = require("../controllers/auth");

// to check if the user is an admin or not
const isAdmin = async (req, res, next) => {
  try {
    const { authorization = "" } = req.headers;
    // extract the token from the authorization header
    const token = authorization.replace("Bearer ", "");

    // verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // get the user data by email
    const user = await getUserByEmail(decoded.email);

    // verify if the user exists and is an admin
    if (user && user.role === "admin") {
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

// to check if the user is an author or not
const isAuthor = async (req, res, next) => {
  try {
    const { authorization = "" } = req.headers;
    // extract the token from the authorization header
    const token = authorization.replace("Bearer ", "");

    // verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // get the user data by email
    const user = await getUserByEmail(decoded.email);

    // verify if the user exists and is an author
    if (user && user.role === "author") {
      // add the user data into the request
      req.user = user;
      // trigger the next function
      next();
    } else {
      // trigger error if not author
      res.status(400).send({ error: "YOU SHALL NOT PASS" });
    }
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: "YOU SHALL NOT PASS" });
  }
};

const isAdminOrAuthor = async (req, res, next) => {
  try {
    await isAdmin(req, res, next);
  } catch {
    await isAuthor(req, res, next);
  }
};

module.exports = {
  isAdmin,
  isAuthor,
  isAdminOrAuthor,
};
