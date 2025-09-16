const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Octokit } = require("octokit");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const octokit = new Octokit({ auth: process.env.PERSONAL_ACCESS_TOKEN });
const owner = process.env.OWNER_NAME;
const repo = process.env.REPO_NAME;

// --- View Issues ---
app.get("/gitdata", async (req, res) => {
  try {
    const issues = await octokit.paginate( octokit.rest.issues.listForRepo, { owner, repo, state: "all",});
    res.json(issues);
  } 
  catch (err) {
    console.error("Error fetching issues:", err);
    res.status(500).json({ error: "Failed to fetch issues" });
  }
});

// --- Create Issue ---
app.post("/createissuse", async (req, res) => {
  const { title, body, state } = req.body;
  try {
    const response = await octokit.rest.issues.create({ owner, repo, title, body,});
    if (state === "closed") {
      await octokit.rest.issues.update({ owner, repo, issue_number: response.data.number, state: "closed",});
    }

    res.json(response.data);
  } 
  catch (err) {
    console.error("Error creating issue:", err);
    res.status(500).json({ error: "Failed to create issue" });
  }
});

// --- Edit Issue ---
app.put("/editissuse", async (req, res) => {
  const { issue_number, title, state, body } = req.body;
  try {
    const response = await octokit.rest.issues.update({ owner, repo, issue_number, title, state, body, });
    res.json(response.data);
  } 
  catch (err) {
    console.error("Error editing issue:", err);
    res.status(500).json({ error: "Failed to update issue" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
