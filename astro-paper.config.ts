import {defineAstroPaperConfig} from './src/types/config';
export default defineAstroPaperConfig({
 site:{url:'https://www.codewithshabib.com/',title:'Code with Shabib',description:'Systems architecture, AI platforms, developer experience, and agentic engineering.',author:'Ahmad Shabibul Hossain',profile:'https://www.linkedin.com/in/ahmadshabibulhossain/',ogImage:'og.svg',lang:'en',timezone:'America/Toronto',dir:'ltr'},
 posts:{perPage:10,perIndex:4,scheduledPostMargin:0},
 features:{lightAndDarkMode:true,dynamicOgImage:false,showArchives:true,showBackButton:true,editPost:{enabled:false},search:'pagefind'},
 socials:[{name:'github',url:'https://github.com/shabib87'},{name:'linkedin',url:'https://www.linkedin.com/in/ahmadshabibulhossain/'}],
 shareLinks:[]
});
