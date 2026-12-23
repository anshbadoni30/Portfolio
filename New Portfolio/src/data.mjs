export const email = 'ab.anshbadoni@gmail.com';
export const profiles = {
  GitHub: 'https://github.com/anshbadoni30',
  LinkedIn: 'https://www.linkedin.com/in/ansh-badoni-522357233/',
  LeetCode: 'https://leetcode.com/u/AnshBadoni/'
};

export const journey = [
  { year: '2026', date: 'January 2026 – Present', name: 'Tata Consultancy Services',
    role: 'Systems Engineer', place: 'Delhi, India' },
  { year: '2021', date: 'October 2021 – June 2025', name: 'Graphic Era University',
    role: 'B.Tech in Computer Science Engineering', place: 'Uttarakhand, India', note: 'CGPA 8.76' },
  { year: '2010', date: '2010 – 2021', name: 'Little Flowers Public School',
    role: 'Central Board of Secondary Education', place: 'Delhi, India', note: 'Class X · March 2019   /   Class XII · March 2021' }
];

export const positions = [
  { ...journey[0],
    summary: 'In my DevOps role, I monitor multiple application interfaces, perform daily health checks and review logs to identify failures. When I find a problem, I raise an incident and investigate the cause.',
    detail: 'I debug interface code to address recurring errors and automate routine operational tasks to reduce manual work.' },
  { role: 'Trainee Programmer', name: 'MoneyShine InfoCom Pvt. Ltd.', place: 'Delhi, India', date: 'July – August 2024',
    summary: 'I worked on real-time traffic sign and signal recognition using YOLOv8x, VGG16 and EfficientNet-B3. The training data covered over 100,000 images, 76 sign categories and three traffic light states. The system reached 76.69% accuracy in tests that included blur and adverse weather.',
    detail: 'I packaged the models with Docker, deployed them on EC2 and used GitHub Actions for builds and testing, S3 for storage and CloudWatch for monitoring.' },
  { role: 'Research Intern', name: 'Graphic Era University', place: 'Uttarakhand, India', date: 'June – July 2024',
    summary: 'I studied mental health detection in text using TextCNN, Bi-LSTM and GRU architectures. With RoBERTa fine-tuning and K-fold cross-validation, the multi-class classifier reached 82% accuracy and a weighted F1 score of 0.80.',
    detail: 'I published a chapter on mental health detection using deep learning in the Elsevier volume Data-Driven Diagnostics and Disease Prediction with AI Optimization.',
    link: 'https://shop.elsevier.com/books/data-driven-diagnostics-and-disease-prediction-with-ai-optimization/singh/978-0-443-26747-5' }
];

export const certificates = [
  ['Claude Certified Developer - Foundations', 'Anthropic', '3 September 2026', 'https://www.credly.com/badges/ebdec49f-305d-4393-b6c6-d4a953a41015'],
  ['Convolutional Neural Networks', 'Andrew Ng · DeepLearning.AI', 'July 2024', 'https://www.coursera.org/account/accomplishments/verify/DCR32VVD2N7A'],
  ['Google Cloud Computing Foundations Certificate', 'Google Cloud', 'April 2024', 'https://www.credly.com/badges/ff95cb1a-21ac-4377-90da-6ded46eeff02/public_url'],
  ['Neural Networks and Deep Learning', 'Andrew Ng · DeepLearning.AI', 'February 2024', 'https://www.coursera.org/account/accomplishments/verify/XYF3WEL5UWUC']
];

export const skills = {
  'Languages & web': ['Python', 'C++', 'Go', 'Java', 'HTML', 'CSS', 'JavaScript', 'SQL'],
  'Backend': ['Flask', 'Node.js', 'REST APIs', 'MCP', 'Azure SQL Database'],
  'AI & retrieval': ['LangChain', 'LangGraph', 'LangSmith', 'FAISS', 'Chroma', 'Hugging Face', 'Ollama', 'OpenAI', 'Gemini', 'Claude', 'TensorFlow', 'Keras', 'YOLOv8'],
  'Cloud & delivery': ['Azure Web App', 'Azure Container Registry', 'AWS EC2', 'AWS CloudWatch', 'Amazon S3', 'Google Cloud', 'Docker', 'GitHub Actions'],
  'Development & testing': ['Git', 'GitHub', 'Selenium', 'JUnit', 'Jenkins']
};

// Optional properties: cover (local URL), finished (ISO date), takeaway (personal note).
export const books = [
  { title: 'Steve Jobs', author: 'Walter Isaacson', cover: '/media/steve-jobs.jpg' },
  { title: 'The Power of Your Subconscious Mind', author: 'Dr. Joseph Murphy', cover: '/media/subconscious-mind.jpg' },
  { title: 'Atomic Habits', author: 'James Clear', cover: '/media/atomic-habits.jpg' },
  { title: 'The Bhagavad Gita', cover: '/media/bhagavad-gita.webp' }
];
