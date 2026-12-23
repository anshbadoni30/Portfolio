// Coordinate pairs position each node on the wide grid, then on the phone grid.
// Set featured to true for Selected Work. Every entry appears on /work.
export const projects = [
  {
    id: 'events', featured: true, name: 'Event Management REST API', date: 'August 2025',
    repo: 'anshbadoni30/Event-Management-REST-API-in-Go',
    intro: 'A Go API for creating events, managing guest lists and finding the events someone is attending.',
    decision: 'Anyone can browse events. To change a guest list, the API checks who owns the event and whether the guest is already on the list.',
    question: 'What happens when an organiser invites the same person twice?',
    details: [
      ['Separating public and protected routes', 'Gin serves versioned endpoints under /api/v1. People can browse events without signing in. For protected requests, middleware verifies the bearer token, looks up the user in SQLite and passes that identity to the handler.'],
      ['Checking ownership', 'The handler loads the event and the invited user. It compares the signed-in user with the event owner before allowing a change. A different organiser receives a 403 response.'],
      ['Handling a repeat invitation', 'An attendee row links a user to an event. The handler checks that pair before inserting it. An existing pair returns 409 Conflict. Otherwise, SQLite assigns an ID and the API returns the new record as JSON.']
    ],
    tools: ['Go', 'Gin', 'SQLite', 'JWT', 'golang-migrate', 'Swagger'],
    diagram: 'Guest list', example: 'What if a guest is invited twice?',
    nodes: {
      client: ['Invite', 'POST request', 'screen', 0,0, 0,0],
      gin: ['Gin', 'Router', 'server', 1,0, 1,0],
      auth: ['JWT', 'Middleware', 'code', 2,0, 1,1],
      owner: ['Owner', 'Permission', 'check', 3,0, 0,1],
      lookup: ['Guest list', 'Check pair', 'search', 3,1, 0,2],
      insert: ['SQLite', 'Insert row', 'db', 2,1, 1,2],
      created: ['Created', '201 · JSON', 'file', 1,1, 1,3],
      duplicate: ['Conflict', '409 · JSON', 'chat', 3,2, 0,3]
    },
    links: [['client','gin'],['gin','auth'],['auth','owner'],['owner','lookup'],['lookup','insert'],['insert','created'],['lookup','duplicate']],
    routes: {
      'Invite': [
        ['client','The organiser sends the event ID and the guest’s user ID.'],
        ['gin','Gin matches POST /api/v1/events/:id/attendees/:userid.'],
        ['auth','Middleware verifies the JWT and loads the signed-in user.'],
        ['owner','The handler finds the event and guest, then confirms ownership.'],
        ['lookup','No attendee row exists for this user and event.'],
        ['insert','SQLite stores the two IDs and assigns an attendee ID.'],
        ['created','The API returns 201 Created with the new attendee record.']
      ],
      'Repeat': [
        ['client','The organiser invites the same guest again.'],
        ['gin','Gin routes the request to the protected attendee endpoint.'],
        ['auth','The token identifies the signed-in organiser.'],
        ['owner','The handler confirms the organiser owns this event.'],
        ['lookup','The event ID and user ID already appear together.'],
        ['duplicate','The API returns 409 Conflict and skips the insert.']
      ]
    }
  },
  {
    id: 'foodbuzzer', featured: true, name: 'FoodBuzzer Backend', date: 'March 2026',
    repo: 'Matvibhor24/FoodBuzzer_backend',
    intro: 'A restaurant backend that connects online orders, kitchen recipes and ingredient stock.',
    decision: 'Two dishes can use the same ingredient. FoodBuzzer adds up what the whole cart needs before the kitchen accepts an order.',
    question: 'How does a kitchen know whether it can make every dish in a cart?',
    details: [
      ['Taking an order', 'Spring MVC validates the request and passes it to the order service. A staff order uses the employee’s restaurant. A public order uses a restaurant slug and requires the restaurant to be live and accepting orders.'],
      ['Counting shared ingredients', 'For each product, the service multiplies the number of portions by the recipe quantity and the ingredient quantity. It groups those amounts by ingredient so that different dishes drawing on the same stock are counted together.'],
      ['From pending to accepted', 'The service checks availability before saving the cart and pending order through Spring Data JPA. Stock can change while an order waits. On acceptance, the service checks quantities again before deducting them. If the deduction fails, the order is marked as failed.']
    ],
    tools: ['Java 17', 'Spring Boot', 'Spring MVC', 'Spring Data JPA', 'MySQL'],
    example: 'Can the kitchen fulfil the entire cart?', diagram: 'Order lifecycle',
    nodes: {
      order: ['Order', 'Spring MVC', 'screen', 0,0, 0,0],
      restaurant: ['Restaurant', 'Live menu', 'server', 1,0, 1,0],
      recipe: ['Recipes', 'Ingredients', 'file', 2,0, 1,1],
      stock: ['Inventory', 'Availability', 'search', 3,0, 0,1],
      pending: ['MySQL', 'Pending order', 'db', 3,1, 0,2],
      receipt: ['Response', '200 · JSON', 'chat', 2,1, 1,2],
      kitchen: ['Kitchen', 'Status update', 'edit', 0,2, 0,3],
      review: ['Recheck', 'Current stock', 'search', 1,2, 1,3],
      deduct: ['Deduct', 'Save stock', 'db', 2,2, 1,4],
      accepted: ['Accepted', 'Order status', 'check', 3,2, 0,4]
    },
    links: [['order','restaurant'],['restaurant','recipe'],['recipe','stock'],['stock','pending'],['pending','receipt'],['kitchen','review'],['review','deduct'],['deduct','accepted']],
    routes: {
      'Checkout': [
        ['order','The customer sends a cart to POST /api/orders/create.'],
        ['restaurant','The service finds the live restaurant by its slug.'],
        ['recipe','Recipes translate dishes into total quantities per ingredient.'],
        ['stock','Compare each total with the stock on hand.'],
        ['pending','JPA saves the cart and a pending order in MySQL.'],
        ['receipt','The controller returns the order details with HTTP 200.']
      ],
      'Accept': [
        ['kitchen','Staff request acceptance via PUT /api/orders/{orderId}/status.'],
        ['review','Recalculate the ingredients and check current stock again.'],
        ['deduct','With enough stock, subtract the quantities and save the changes.'],
        ['accepted','Save the accepted status and return the updated order.']
      ]
    }
  },
  {
    id: 'insurance', name: 'AI Insurance Chatbot', date: 'May 2025', repo: 'anshbadoni30/insurance_chatbot', featured: false,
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
