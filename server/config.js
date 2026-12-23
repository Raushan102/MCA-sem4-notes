// slug, name, code, emoji, units: [key, title, file|null]  (null = notes not added yet; a file is a JSON note)
module.exports = [
 {slug:'fastapi',name:'FastAPI',code:'',emoji:'⚡',units:[['section-1-getting-started','Section 1 — Getting Started','section-1-getting-started.json'],['section-2-building-first-api','Section 2 — Building Your First API (Lectures 9 & 10)','section-2-building-first-api.json'],['section-3-routes-path-parameters','Section 3 — Routes and Path Parameters (Lectures 20–29)','section-3-routes-path-parameters.json'],['section-4-query-parameters-validation','Section 4 — Query Parameters and Validation (Lectures 30–44)','section-4-query-parameters-validation.json'],['section-5-cookies-headers','Section 5 — Cookies and Headers (Lectures 45–50)','section-5-cookies-headers.json'],['section-6-database-sqlmodel','Section 6 — Database, SQLModel and the Engine (Lectures 51–60)','section-6-database-sqlmodel.json'],['section-7-crud','Section 7 — CRUD with SQLModel (Lectures 63–80)','section-7-crud.json']]},

 {slug:'computer-graphics',name:'Computer Graphics',code:'CCMCA403',emoji:'🎨',units:[
  ['unit-1','Introduction','unit-1.json'],['unit-2','Graphics Hardware and Input Devices','unit-2.json'],['unit-3','Interaction','unit-3.json'],
  ['unit-4','Geometrical Transformation','unit-4.json'],['unit-5','3D Transformation','unit-5.json'],
  ['unit-6','Viewing in 3D','unit-6.json'],['unit-7','Achromatic and Coloured Light','unit-7.json'],['unit-8','Visible-Surface Determination','unit-8.json']]},
 {slug:'cloud-computing',name:'Cloud Computing',code:'',emoji:'☁️',units:[
  ['unit-1','Introduction','unit-1.json'],['unit-2','Cloud Models and Cloud as a Service','unit-2.json'],['unit-3','Cloud Solutions','unit-3.json'],
  ['unit-4','Cloud Offerings and Management','unit-4.json'],['unit-5','Cloud Virtualization Technology','unit-5.json'],
  ['unit-6','Cloud and SOA','unit-6.json'],['unit-7','Cloud Infrastructure Benchmarking','unit-7.json']],
  extras:[['question-bank','Previous-Year Question Bank','question-bank.json'],['important-questions','Important Questions and Priority','important-questions.json']]},
 {slug:'erp',name:'ERP',code:'ECMCA402B',emoji:'🏭',units:[
  ['unit-1','Introduction to ERP','unit-1.json'],['unit-2','Enterprise: An Overview','unit-2.json'],['unit-3','ERP and Related Technologies','unit-3.json'],['unit-4','A Manufacturing Perspective','unit-4.json'],
  ['unit-5','Product Data Management','unit-5.json'],['unit-6','Benefits of ERP and ERP Market','unit-6.json'],['unit-7','Implementation and Case Studies','unit-7.json']],
  extras:[['syllabus-priority','Syllabus, Priority and Predicted Questions','syllabus-priority.json']]},
 {slug:'python',name:'Python',code:'',emoji:'🐍',units:[
  ['idiomatic-python','Idiomatic Python — Functions, Classes & Comprehensions','idiomatic-python.json'],
  ['core-data-structures','Core Data Structures — Lists, Tuples, Sets, Dicts & Generators','core-data-structures.json'],
  ['type-hints-models','Type Hints, Dataclasses & Pydantic Models','type-hints-models.json'],
  ['core-concepts','Core Concepts','core-concepts.json'],
  ['exceptions','Exceptions — All 33 Built-in Errors','exceptions.json'],
  ['modules-packages','Modules & Packages','modules-packages.json'],
  ['files-paths-env-serialization','Files, Paths, Environment Variables & Serialization','files-paths-env-serialization.json'],
  ['asyncio','Asynchronous Programming with asyncio','asyncio.json'],
  ['threading','Python Threading — From Beginner to Advanced','threading.json'],
  ['uv','Environments & Dependencies with uv','uv.json'],
  ['testing-debugging','Unit Testing with pytest, Debugging & Logging','testing-debugging.json'],
  ['http-rest-json','The Web: HTTP, REST & JSON','http-rest-json.json']],
  extras:[['handwritten-notes','Exceptions — Handwritten Notes (PDF)','handwritten-notes.json']]}];
