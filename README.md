To run the tests for this project, install all the required dependencies by running 

```npm install```

Once the dependencies are installed you can run the tests with

```npm test```

If the `npm test` command does not work on your system, you can run the underlying 
command yourself.

```
npx mocha tests --recursive
```

## Using an AI assistant

`AGENTS.md` in this repository tells AI coding assistants how this course wants
them to help: as a tutor who explains errors, asks questions and gives hints,
not by writing your answers. Most assistants read it automatically. It is in
the open, so read it too.

AI code suggestions are switched off for this homework (`.vscode/settings.json`
and the Codespace's settings): Copilot's inline completions, its next-edit
suggestions, and agent mode. **Never turn them back on in this course**, in
this repository or any other. They write the code before you have worked out
what it should do, and the code you hand in has to be your own: I may ask you
to explain any line of it. Chat is on, and it follows `AGENTS.md`: ask it about
an error, a failing test or an idea.
