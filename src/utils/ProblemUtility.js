 //// https://rapidapi.com/onecompiler-onecompiler-default/api/onecompiler-apis/playground/Execute%20Code
const axios = require("axios");

const LANGUAGES = {
  cpp: { language: "cpp", file: "main.cpp" },
  c: { language: "c", file: "main.c" },
  java: { language: "java", file: "Main.java" },
  python: { language: "python", file: "index.py" },
  javascript: { language: "javascript", file: "index.js" },
  typescript: { language: "typescript", file: "index.ts" },
};

const getLanguageById = (lang) => {
  if (typeof lang !== "string") return undefined;
  return LANGUAGES[lang.toLowerCase()];
};

const normalize = (s) => (s || "").replace(/\r\n/g, "\n").trim();

const runOne = async ({ source_code, language_id, stdin, expected_output }) => {
  const response = await axios.post(
    "https://onecompiler-apis.p.rapidapi.com/api/v1/run",
    {
      language: language_id.language,
      stdin: stdin || "",
      files: [{ name: language_id.file, content: source_code }],
    },
    {
      headers: {
        "x-rapidapi-key": process.env.RAPIDAPI_KEY,
        "x-rapidapi-host": "onecompiler-apis.p.rapidapi.com",
        "Content-Type": "application/json",
      },
    }
  );

  const data = response.data;
  return {
    ...data,
    passed:
      !data.stderr &&
      !data.exception &&
      normalize(data.stdout) === normalize(expected_output),
  };
};

const submitBatch = async (submissions) => {
  const results = [];
  for (const submission of submissions) {
    results.push(await runOne(submission));
  }
  return results;
};

module.exports = { getLanguageById, submitBatch };
