import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'

const widths = [375, 768, 1024, 1440]
const titles = [
  'Overview', 'Palimpsest: Journals', 'LinchMoot: Overview', 'aWlWrite: Overview', 'Corvex: Overview',
  'Palimpsest: Sessions', 'Palimpsest: Search', 'Palimpsest: Settings',
  'LinchMoot: Tasks', 'LinchMoot: Messages', 'LinchMoot: Agents', 'LinchMoot: Decisions',
  'aWlWrite: Files', 'aWlWrite: History', 'aWlWrite: Policies', 'aWlWrite: Settings',
  'Corvex: Findings', 'Corvex: Runs', 'Corvex: Rules', 'Corvex: Settings',
  'Foundation: Charts', 'Foundation: Controls', 'Foundation: Tables', 'Foundation: Theme', 'Foundation: Configuration',
]
const fixtureSource = (configUrl, reactUrl) => `(async()=>{
  const {default:config}=await import(${JSON.stringify(configUrl)});
  const {default:React}=await import(${JSON.stringify(reactUrl)});
  const {ChartCanvas}=await import('/src/core/charts/shared/ChartCanvas.tsx');
  const {rose}=await import('/src/core/charts/shared/builders/rose.ts');
  const {ringGauge}=await import('/src/core/charts/shared/builders/ringGauge.ts');
  const {Workspace,WorkspaceSection}=await import('/src/core/layout/Workspace.tsx');
  const rows=[{tool_status:'success',rate_pct:80},{tool_status:'error',rate_pct:20}];
  const columns={category:'tool_status',value:'rate_pct'},single=[rows[0]];
  const chart=(title,sizing,option,data)=>React.createElement(WorkspaceSection,{title,key:title},
    React.createElement(ChartCanvas,{label:title,rows:data,columns,option,sizing}));
  const fixture=()=>React.createElement(Workspace,{title:'Family proportions',description:'Authored layout fixtures, not production telemetry.'},
    chart('Rose composition','composition',rose({rows,columns,units:'%'}),rows),
    chart('Single gauge','gauge',ringGauge({rows:single,columns,units:'%'},[{id:'success',label:'Success',center:['50%','45%'],radius:'58%'}]),single),
    chart('Gauge row','gaugeRow',ringGauge({rows,columns,units:'%'},[
      {id:'success',label:'Success',center:['25%','45%'],radius:'34%'},
      {id:'error',label:'Error',center:['75%','45%'],radius:'34%'}]),rows));
  window.layoutFixture={config,component:React.lazy(()=>Promise.resolve({default:fixture}))};
  config.pages=[{path:'/layout-family-fixture',title:'Family proportions',component:window.layoutFixture.component}];
  history.pushState(null,'','/layout-family-fixture');dispatchEvent(new PopStateEvent('popstate'));
})()`

export async function verifyLayoutScalability({ command, evaluate, waitUntil, capture, events, origin, evidence, axeFile }) {
  const report = { compositions: [], families: [], navigation: [] }
  let operation = 'capture compositions'
  const key = async (key, code, text) => {
    await command('Input.dispatchKeyEvent', {type:'keyDown',key,code:key,windowsVirtualKeyCode:code,...(text?{text}:{})})
    await command('Input.dispatchKeyEvent', {type:'keyUp',key,code:key,windowsVirtualKeyCode:code})
  }
  const family = async (name, title, width) => {
    await evaluate(`document.querySelector('section[aria-label="${title}"]').scrollIntoView({block:'center'})`)
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    const bounds = await evaluate(`(()=>{const host=document.querySelector('section[aria-label="${title}"] .cortex-chart');return {width:host.clientWidth,height:host.clientHeight,sizing:host.parentElement.dataset.sizing}})()`)
    assert.ok(bounds.width > 0 && bounds.height > 0)
    const library = events.findLast(event=>event.method==='Network.responseReceived'&&event.params.response.url.includes('/echarts_core.js'))?.params.response.url
    assert.ok(library)
    await evaluate(`(async()=>{
      const {getInstanceByDom}=await import(${JSON.stringify(library)});
      const chart=getInstanceByDom(document.querySelector('section[aria-label="${title}"] .cortex-chart'));
      while(!chart.getZr().animation.isFinished()) await new Promise(resolve=>setTimeout(resolve,16));
    })()`)
    await capture('family-' + name + '-' + width)
    report.families.push({family:name,width,bounds})
  }
  logger.log('Layout scalability requested: evidence=' + evidence, 'info')
  try {
    for (const width of widths) {
      await command('Emulation.setDeviceMetricsOverride', {width,height:1000,deviceScaleFactor:1,mobile:false})
      for (const [route,name,ready] of [
        ['/','overview',"document.querySelector('section[aria-label=Palimpsest] table')"],
        ['/palimpsest','palimpsest',"document.querySelector('section[aria-label=\"Adapter status\"] tbody tr')"],
        ['/examples','form-config',"document.querySelector('#example-draft')"],
        ['/examples/charts','chart-reference',"[...document.querySelectorAll('.cortex-chart')].filter(host=>host.querySelector('canvas')).length===5"],
      ]) {
        operation = 'composition ' + name + ' at ' + width
        await command('Page.navigate', {url:origin+route})
        await waitUntil(ready)
        await evaluate('document.fonts.ready')
        const layout = await evaluate(`(()=>{
          const main=document.querySelector('main');return {bodyOverflow:document.documentElement.scrollWidth>innerWidth,
            workspaceOverflow:main.scrollWidth>main.clientWidth,
            surfaces:[...main.querySelectorAll('section')].map(node=>({title:node.getAttribute('aria-label'),
              background:getComputedStyle(node).backgroundColor,contained:node.classList.contains('cortex-workspace__section--contained')}))};
        })()`)
        report.lastLayout = {route,width,layout}
        assert.equal(layout.bodyOverflow,false,JSON.stringify({route,width,layout}))
        assert.equal(layout.workspaceOverflow,false,JSON.stringify({route,width,layout}))
        await evaluate(readFileSync(axeFile,'utf8'))
        const axe = await evaluate("(async()=>{const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return {violations:a.violations,incomplete:a.incomplete,passes:a.passes.length}})()")
        assert.equal(axe.violations.length,0,JSON.stringify(axe.violations))
        const height = await evaluate("document.querySelector('main').scrollHeight+document.querySelector('main').getBoundingClientRect().top+40")
        await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
        if(name==='chart-reference') {
          const library = events.findLast(event=>event.method==='Network.responseReceived'&&event.params.response.url.includes('/echarts_core.js'))?.params.response.url
          assert.ok(library)
          await evaluate(`(async()=>{
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            const {getInstanceByDom}=await import(${JSON.stringify(library)});
            while([...document.querySelectorAll('.cortex-chart')].some(host=>!getInstanceByDom(host)?.getZr().animation.isFinished()))
              await new Promise(resolve=>setTimeout(resolve,16));
          })()`)
        }
        await capture('composition-'+name+'-'+width)
        report.compositions.push({route,width,layout,axe})
        await command('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false})
        if(name==='chart-reference') {
          for(const [name,title] of [['stream','Token flow by model'],['calendar','Daily usage calendar'],
            ['area','Cost by provider'],['sankey','Token flow'],['ranked','Top models by tokens']]) await family(name,title,width)
        }
      }
      operation = 'install in-memory page registrations'
      const configUrl = events.findLast(event=>event.method==='Network.responseReceived'&&event.params.response.url.endsWith('/site.config.ts'))?.params.response.url
      const reactUrl = events.findLast(event=>event.method==='Network.responseReceived'&&/\/react\.js(?:\?|$)/.test(event.params.response.url))?.params.response.url
      assert.ok(configUrl&&reactUrl,'Runtime config and React must be observed on the wire')
      await evaluate(fixtureSource(configUrl,reactUrl))
      await waitUntil("[...document.querySelectorAll('.cortex-chart')].filter(host=>host.querySelector('canvas')).length===3")
      await new Promise(resolve=>setTimeout(resolve,600))
      for(const [name,title] of [['rose','Rose composition'],['gauge','Single gauge'],['gauge-row','Gauge row']]) await family(name,title,width)
      for(const count of [5,12,25]) {
        operation = 'navigation '+count+' pages at '+width
        await evaluate(`(()=>{
          const f=window.layoutFixture;
          f.config.pages=${JSON.stringify(titles)}.slice(0,${count}).map((title,index)=>({path:'/layout-page-'+index,title,component:f.component}));
          history.pushState(null,'','/layout-page-'+(${count}-1));dispatchEvent(new PopStateEvent('popstate'));
        })()`)
        await waitUntil("document.querySelectorAll('nav a').length==="+count)
        await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        const initial = await evaluate(`(()=>{
          const nav=document.querySelector('nav'),a=nav.querySelector('[aria-current=page]').getBoundingClientRect(),n=nav.getBoundingClientRect();
          return {activeVisible:a.left>=n.left&&a.right<=n.right,scrollLeft:nav.scrollLeft,scrollWidth:nav.scrollWidth,clientWidth:nav.clientWidth,
            bodyOverflow:document.documentElement.scrollWidth>innerWidth};
        })()`)
        await capture('navigation-'+count+'-'+width+'-active')
        const keyboard = []
        await evaluate("document.querySelector('nav a').focus()")
        for(let index=0;index<count;index++) {
          keyboard.push(await evaluate(`(()=>{
            const link=document.activeElement,a=link.getBoundingClientRect(),n=document.querySelector('nav').getBoundingClientRect(),css=getComputedStyle(link);
            return {href:link.getAttribute('href'),visible:a.left>=n.left&&a.right<=n.right,outline:css.outlineStyle,outlineWidth:css.outlineWidth};
          })()`))
          if(index<count-1) await key('Tab',9)
        }
        await capture('navigation-'+count+'-'+width+'-keyboard')
        await key('Enter',13,'\r')
        assert.equal(await evaluate('location.pathname'),'/layout-page-'+(count-1))
        assert.equal(initial.bodyOverflow,false)
        report.navigation.push({width,count,initial,keyboard})
      }
    }
    writeFileSync(paths.joinPath(evidence,'layout-scalability.json'),JSON.stringify(report,null,2))
    assert.ok(report.navigation.every(item=>item.initial.activeVisible && item.keyboard.every((link,index)=>link.visible && link.href==='/layout-page-'+index)),
      'Active or focused item outside navigation viewport; inspect layout-scalability.json')
    logger.log('Layout scalability verified: compositions='+report.compositions.length+', families='+report.families.length+', navigation='+report.navigation.length+', evidence='+evidence,'success')
  } catch(error) {
    writeFileSync(paths.joinPath(evidence,'layout-scalability.json'),JSON.stringify(report,null,2))
    throw new Error('Layout scalability failed: operation='+operation+', evidence='+evidence+', error='+error.stack,{cause:error})
  }
}
