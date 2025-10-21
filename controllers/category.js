/*
  INSTRUCTION: setup the Category controller here
*/
// import the Category model
const Category = require("../models/category");

async function getCategories(
  name,
  page = 1,
  itemsPerPage = 20,
  order = 1,
  sort = "name"
) {
  // create an empty container for filter
  let filter = {};
  // if exists, then only add it into the filter container
  if (name) {
    filter.name = name;
  }

  // apply the filters
  return await Category.find(filter)
    .limit(itemsPerPage) // limit the number of items
    .skip((page - 1) * itemsPerPage)
    .sort({ [sort]: order }); // published_on: -1
}

async function addCategory(name) {
  // create new category
  const newPost = new Category({
    name,
  });
  // save the new category into MongoDB
  await newPost.save(); // clicking the save button
  return newPost;
}

async function updateCategory(id, name) {
  // update category
  return await Category.findByIdAndUpdate(
    id,
    {
      name,
    },
    {
      new: true,
    }
  );
}

async function deleteCategory(id) {
  // delete category
  return await Category.findByIdAndDelete(id);
}

module.exports = {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
};
