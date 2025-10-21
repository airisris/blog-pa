/* INSTRUCTION: setup the categories router here */
const express = require("express");
// create a express router
const router = express.Router();

const { isAdmin } = require("../middleware/roles");
const {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/category");
const Post = require("../models/post");

// get all categories
router.get("/", async (req, res) => {
  try {
    const name = req.query.name;
    const page = req.query.page;
    const itemsPerPage = req.query.limit;
    const order = req.query.order === "desc" ? -1 : 1;
    const sort = req.query.sort;
    res
      .status(200)
      .send(await getCategories(name, page, itemsPerPage, order, sort));
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: error.message });
  }
});

// add new category
router.post("/", isAdmin, async (req, res) => {
  try {
    const name = req.body.name;

    // error checking
    if (!name) {
      return res.status(400).send({
        message: "All the fields are required",
      });
    }

    res.status(200).send(await addCategory(name));
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// update category
router.put("/:id", isAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const name = req.body.name;

    // error checking
    if (!name) {
      return res.status(400).send({
        message: "All the fields are required",
      });
    }

    res.status(200).send(await updateCategory(id, name));
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

// delete post
router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const post = await Post.findOne({ category: id });

    if (post) {
      return res
        .status(400)
        .send({ error: "Cannot delete categories with associated posts" });
    }

    await deleteCategory(id);

    res.status(200).send({
      message: `Category with the ID of ${id} has been deleted`,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({ error: error.message });
  }
});

module.exports = router;
