import {getHomepageWriting} from './homepage-writing.mjs';
export const positioning={name:'Ahmad Shabibul Hossain',title:'Staff+ Engineer · Systems Architecture & AI Platforms',description:'I write about software architecture, developer platforms, agentic engineering, and the systems that shape how modern software gets built.'};
export const startHere=[
{slug:'the-invisible-bug-how-silent-assumptions-sabotage-mobile-systems',theme:'Systems Architecture',reason:'Find the assumptions and missing contracts behind a bug that crosses system boundaries.'},
{slug:'building-a-mcp-rag-server-enhancing-developer-tools-with-contextual-documentation-search',theme:'AI Platforms & Developer Experience',reason:'Connect developer tools to useful documentation and context, with a practical MCP and RAG architecture.'},
{slug:'ai-assisted-workflows-back-to-software-engineering-principles',theme:'Agentic Engineering',reason:'Why cheaper code makes boundaries, feedback, and engineering judgment more important.'}
];
export const themes=[
{title:'Systems Architecture',description:'Boundaries, modernization, and evolution paths for systems that need to keep changing.'},
{title:'AI Platforms',description:'Infrastructure, context, interfaces, and governance around useful AI systems.'},
{title:'Developer Experience',description:'Better feedback loops for how engineers build, test, review, and ship.'},
{title:'Agentic Engineering',description:'Practical orchestration, review gates, and human control for agent workflows.'}
];
export const featured=['using-notion-as-shared-memory-across-claude-surfaces','the-invisible-bug-how-silent-assumptions-sabotage-mobile-systems','the-cost-of-ignoring-platform-power-in-mobile-development','architecting-for-testability-in-swift-with-mockable-spyable-and-swift-testing-framework','better-architecture-in-ios-breaking-down-massive-view-controller-using-solid-mvp-for-dummies'];


export const homeIntro='I believe robust systems tell clear stories. More than a decade of building mobile platforms has taught me that clarity usually beats cleverness, especially when the problem itself isn’t clear yet.';
export const publicContact={linkedIn:'https://www.linkedin.com/in/ahmadshabibulhossain/',email:'mailto:ahmad@codewithshabib.com'};
export {getHomepageWriting as getSelectedWriting} from './homepage-writing.mjs';
export const selectedWriting=getHomepageWriting();
