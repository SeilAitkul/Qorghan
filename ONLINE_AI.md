# Optional online LLM

The double-click HTML works offline with a trained local intent model and factual account-based responses. It is **not** a large language model. The antifraud transfer model remains a separate trained logistic regression.

For free-form online conversation, the local Node server includes an OpenAI Responses API adapter. It needs your own API key and an enabled model ID. No key is shipped, requested in the browser, stored in localStorage, or embedded in the HTML. Do not add your key to the ZIP.

In a terminal in the project folder, set the environment variables for that terminal only, then run the server:

```powershell
$env:OPENAI_API_KEY = 'YOUR_OWN_KEY'
$env:OPENAI_MODEL = 'YOUR_ENABLED_MODEL_ID'
npm start
```

Open http://127.0.0.1:4173, go to the chat and enable the online LLM checkbox. Until you enable it, replies stay local. With the checkbox enabled, messages and aggregate demo-account facts are sent to OpenAI. Card numbers and phone numbers are not included in the context summary. API usage can incur charges on the supplied account.

Provider errors or timeouts fall back to a clearly labelled local response. AI cannot execute transfers or product actions. The provider path is covered with mocked responses; a live LLM call has not been tested because no API credential was supplied.

API reference: https://platform.openai.com/docs/api-reference/responses/create

The Node server binds only to loopback and rejects unrecognized Host/Origin headers. This demo server is not production authentication, abuse protection or a deployment architecture.
