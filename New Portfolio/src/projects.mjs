// Node positions use column and row pairs for the wide and narrow diagrams.
// A route is an ordered list of node IDs and the captions shown on arrival.
export const projects = [
  {
    id: 'docsense', name: 'DocSense AI', date: 'November 2025', repo: 'DocSense-AI',
    question: 'How do you answer a question when the first search turns up the wrong pages?',
    intro: 'A document assistant that checks the relevance of retrieved passages before it drafts an answer.',
    decision: 'I put a grading step between search and generation so the system can rewrite a weak query and search again.',
    details: [
      ['Indexing documents', 'Gemini turns document passages into vectors. Chroma stores them alongside the text, so a question can find a passage even when the wording differs.'],
      ['Choosing the next step', 'LangGraph coordinates retrieval, grading, rewriting, generation and validation. Searching again costs an extra round trip, but it gives the assistant a chance to recover from a poor match before writing an answer.'],
      ['Results from my project evaluation', 'I recorded a 35% improvement in document relevance, a 40% improvement in response accuracy and a 30% reduction in hallucination rates. These are the figures reported in my résumé.']
    ],
    tools: ['Python', 'LangChain', 'LangGraph', 'Gemini', 'Chroma'],
    example: '“Which section explains returns?”',
    diagram: 'LangGraph · illustrative flow',
    nodes: {
      docs: ['Documents', 'PDF input', 'file', 0,0, 0,0],
      embed: ['Gemini', 'Embeddings', 'spark', 1,0, 1,0],
      db: ['Chroma', 'Vector index', 'db', 2,0, 1,1],
      query: ['Question', 'User input', 'chat', 0,1, 0,1],
      search: ['Retrieve', 'Similarity search', 'search', 1,1, 0,2],
      grade: ['Grade', 'Relevance', 'check', 2,1, 1,2],
      rewrite: ['Rewrite', 'Refine query', 'edit', 1,2, 0,3],
      generate: ['Gemini', 'Generation', 'spark', 3,1, 1,3],
      validate: ['Validate', 'Answer check', 'check', 3,2, 1,4]
    },
    links: [['docs','embed'],['embed','db'],['db','search'],['query','search'],['search','grade'],['grade','rewrite'],['rewrite','search'],['grade','generate'],['generate','validate']],
    routes: {
      'Ask': [
        ['query','The question enters the LangGraph workflow.'],
        ['search','Search the Chroma index for passages related to the question.'],
        ['grade','Check whether those passages are useful for answering the question.'],
        ['generate','Gemini drafts a response from the selected passages.'],
        ['validate','Check the generated answer before returning it.']
      ],
      'Retry': [
        ['query','Start with the same example question.'],
        ['search','Retrieve the closest matching passages.'],
        ['grade','In this example, the retrieved material is too weak to use.'],
        ['rewrite','Rephrase the question to make the next search more specific.'],
        ['search','Run a second search against the same document index.'],
        ['grade','Check the new evidence. This time the passages are relevant.'],
        ['generate','Generate a response using the improved context.'],
        ['validate','Validate the answer after the retry.']
      ],
      'Index': [
        ['docs','Prepare passages from the source documents.'],
        ['embed','Use Gemini embeddings to represent the text as vectors.'],
        ['db','Store the vectors in Chroma for later searches.']
      ]
    }
  },
  {
    id: 'insurance', name: 'AI Insurance Chatbot', date: 'May 2025', repo: 'insurance_chatbot',
    question: 'How can a follow-up question keep the policy and the conversation in context?',
    intro: 'A conversational assistant that searches insurance documents and brings the relevant passages into a chat.',
    decision: 'I index the PDFs ahead of time, so the app can look up three relevant passages without reading every policy on each request.',
    details: [
      ['Preparing the index', 'LangChain splits policy PDFs into 1,000-character chunks with a 150-character overlap. That overlap helps keep clauses together at chunk boundaries. Gemini text-embedding-004 encodes the chunks for a local FAISS index.'],
      ['Following a conversation', 'Flask combines the question with conversation history. FAISS returns up to three passages. Gemini 2.0 Flash receives the prompt and any matching text. A keyword check routes certain uncertain replies to a human contact message. This check can miss a confidently worded error.'],
      ['Shipping the service', 'The browser receives a formatted JSON response from Flask. Separately, GitHub Actions builds the Docker image, pushes it to Azure Container Registry and deploys it to Azure Web App.']
    ],
    tools: ['Python', 'Flask', 'LangChain', 'FAISS', 'Gemini', 'Docker', 'Azure'],
    example: '“Where can I find the renewal terms?”',
    diagram: 'Request & deployment',
    nodes: {
      browser: ['Browser', 'Chat interface', 'screen', 0,0, 0,0],
      flask: ['Flask', 'POST /ask', 'server', 1,0, 1,0],
      faiss: ['FAISS', 'Top 3 matches', 'db', 2,0, 1,1],
      context: ['Context', 'Prompt + text', 'file', 3,0, 1,2],
      gemini: ['Gemini', '2.0 Flash', 'spark', 3,1, 0,2],
      reply: ['Response', 'Check & format', 'chat', 0,1, 0,1],
      github: ['Actions', 'GitHub', 'git', 0,2, 0,3],
      docker: ['Docker', 'Image build', 'box', 1,2, 1,3],
      registry: ['Registry', 'Azure ACR', 'db', 2,2, 1,4],
      deploy: ['Web App', 'Azure', 'cloud', 3,2, 0,4]
    },
    links: [['browser','flask'],['flask','faiss'],['faiss','context'],['context','gemini'],['gemini','reply'],['reply','browser'],['github','docker'],['docker','registry'],['registry','deploy']],
    routes: {
      'Ask': [
        ['browser','A visitor submits the example question in the chat.'],
        ['flask','Flask adds the conversation history to the question.'],
        ['faiss','The local index retrieves up to three similar policy passages.'],
        ['context','Combine the retrieved text, the instructions and the conversation.'],
        ['gemini','Gemini 2.0 Flash generates a reply.'],
        ['reply','Check for uncertainty phrases, apply the fallback if needed and format the result.'],
        ['browser','The browser displays the response from Flask.']
      ],
      'Deploy': [
        ['github','A push to the project’s main branch starts the GitHub Actions workflow.'],
        ['docker','Docker packages the Python app and dependencies.'],
        ['registry','Publish the container image to Azure Container Registry.'],
        ['deploy','Deploy the new image to Azure Web App.']
      ]
    }
  }
];
