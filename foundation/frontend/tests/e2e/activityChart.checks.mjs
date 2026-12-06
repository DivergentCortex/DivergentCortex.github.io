import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'
import { verifyRowDetailChart } from './rowDetailChart.checks.mjs'

export async function verifyActivityCharts({ command, evaluate, waitUntil, capture, clickText, key, point, events, backend, evidence, axeFile }) {
  const scopes = Object.fromEntries(['Agent dispatch', 'Block composition', 'Hook activity', 'Tool outcomes']
    .map(name => [name, `section[aria-label="${name}"]`]))
  const agent = scopes['Agent dispatch'], rose = scopes['Block composition'], hooks = scopes['Hook activity'], gauges = scopes['Tool outcomes']
  const title = text => `document.querySelector('[role=dialog] h2')?.textContent === ${JSON.stringify(text)}`
  const plotted = scope => `document.querySelector(${JSON.stringify(scope + ' canvas')})?.width > 0`
  const ready = plotted(agent) + ' && ' + plotted(rose) + ' && ' + plotted(gauges) +
    ` && document.querySelectorAll(${JSON.stringify(hooks + ' td button')}).length === 4`
  const close = async () => { await key('Escape'); await waitUntil("!document.querySelector('[role=dialog]')") }
  const reload = async () => {
    const start=events.length
    await command('Page.reload',{ignoreCache:true})
    const deadline=performance.now()+15000
    const loaded=()=>events.slice(start).some(event=>event.method==='Page.loadEventFired')
    while(!loaded()&&performance.now()<deadline) await new Promise(resolve=>setTimeout(resolve,25))
    assert.ok(loaded(),'Reload must complete before reading its new document')
  }
  const expectedFailures = []
  const expectFailure = (status, range = '2026-09-01') => {
    for (const path of ['dispatch', 'composition', 'hooks', 'outcomes']) expectedFailures.push({
      url: backend + '/api/activity/' + path + '?dateFrom=' + range + '&dateTo=2026-10-31', status,
    })
  }
  let operation = 'loading'
  logger.log('Activity chart parity requested: backend=' + backend + ', evidence=' + evidence, 'info')
  try {
    for (const scope of Object.values(scopes)) await waitUntil(`document.querySelector(${JSON.stringify(scope + ' [data-state=loading]')})`)
    await capture('activity-loading')
    const paused = new Map(events.filter(event => event.method === 'Fetch.requestPaused')
      .map(event => [event.params.request.url, event]))
    assert.equal(paused.size, 4)
    for (const event of paused.values()) await command('Fetch.continueRequest', { requestId: event.params.requestId })
    await command('Fetch.disable')
    await waitUntil(ready)
    const library = events.find(event => event.method === 'Network.responseReceived' && event.params.response.url.includes('/echarts_core.js'))?.params.response.url
    assert.ok(library)
    const chartProbe = async (scope, expression) => evaluate(`(async () => {
      const {getInstanceByDom} = await import(${JSON.stringify(library)});
      const element = document.querySelector(${JSON.stringify(scope + ' .cortex-chart')});
      const chart = getInstanceByDom(element);
      while (!chart.getZr().animation.isFinished()) await new Promise(resolve => setTimeout(resolve,16));
      ${expression} })()`)
    const pointer = async (scope, kind) => {
      await evaluate(`document.querySelector(${JSON.stringify(scope)}).scrollIntoView({block:'center'})`)
      return chartProbe(scope, `const bounds=element.getBoundingClientRect();
        const series=chart.getModel().getSeriesByIndex(0);
        const shape=${kind === 'rose' ? 'series.getData().getItemLayout(1)' : 'chart.getViewOfSeriesModel(series)._progressEls[0].shape'};
        const angle=(shape.startAngle+shape.endAngle)/2, radius=(shape.r+shape.r0)/2;
        return {x:bounds.x+shape.cx+Math.cos(angle)*radius,y:bounds.y+shape.cy+Math.sin(angle)*radius};`)
    }
    const clickPointer = async position => {
      await command('Input.dispatchMouseEvent', { type:'mouseMoved', ...position })
      await command('Input.dispatchMouseEvent', { type:'mousePressed', ...position, button:'left',buttons:1,clickCount:1 })
      await command('Input.dispatchMouseEvent', { type:'mouseReleased', ...position, button:'left',clickCount:1 })
    }
    operation = 'raw geometry and responsive renders'
    assert.deepEqual(await chartProbe(gauges, `return chart.getModel().getSeries().map(series=>({
      dimension:series.getData().mapDimension('value'),value:series.getData().get('rate_pct',0),raw:series.getData().getRawDataItem(0)}));`), [
      {dimension:'rate_pct',value:80,raw:{tool_status:'success',count:8,rate_pct:80}},
      {dimension:'rate_pct',value:20,raw:{tool_status:'error',count:2,rate_pct:20}},
      {dimension:'rate_pct',value:0,raw:{tool_status:'blocked',count:0,rate_pct:0}},
    ])
    for (const width of [375,768,1024,1440]) {
      await command('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false})
      for (const [name,scope] of Object.entries(scopes)) {
        await evaluate(`document.querySelector(${JSON.stringify(scope)}).scrollIntoView({block:'start'});document.activeElement?.blur()`)
        await command('Input.dispatchMouseEvent',{type:'mouseMoved',x:8,y:8})
        if(scope!==hooks) {
          assert.equal(await chartProbe(scope,`let resting=true;
            chart.getModel().eachSeries(series=>series.getData().eachItemGraphicEl(element=>{
              if(element.currentStates.some(state=>['emphasis','blur','select'].includes(state))) resting=false;
            }));return resting;`),true)
        }
        await new Promise(resolve=>setTimeout(resolve,160))
        assert.ok(await evaluate('document.documentElement.scrollWidth <= innerWidth'))
        await capture('activity-'+name.toLowerCase().replaceAll(' ','-')+'-'+width)
      }
    }
    // Capture every neutral breakpoint before the first real mark interaction.
    for (const width of [375,768,1024,1440]) {
      await command('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:false})
      await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
      for (const [scope,kind,observation,selectedTitle] of [
        [rose,'rose','tool_use 25 blocks','Combined tool totals'],
        [gauges,'gauge','success 80 %','Tools for outcome'],
      ]) {
        const mark=await pointer(scope,kind)
        await command('Input.dispatchMouseEvent',{type:'mouseMoved',...mark})
        await waitUntil(`document.querySelector(${JSON.stringify(scope+' .cortex-tooltip')})?.textContent.includes(${JSON.stringify(observation)})`)
        await capture('activity-'+kind+'-hover-'+width)
        await clickPointer(mark)
        await waitUntil(title(selectedTitle)+" && document.querySelector('[role=dialog] canvas')")
        assert.ok(await evaluate("document.querySelector('[role=dialog]').textContent.includes('Units: events.')"))
        await capture('activity-'+kind+'-selected-'+width)
        await close()
        await waitUntil(`document.activeElement === document.querySelector(${JSON.stringify(scope+' .cortex-chart')})`)
      }
    }
    operation = 'rose pointer and terminal tool status'
    const rosePoint = await pointer(rose,'rose')
    await command('Input.dispatchMouseEvent',{type:'mouseMoved',...rosePoint})
    await waitUntil(`document.querySelector(${JSON.stringify(rose+' .cortex-tooltip')})?.textContent.includes('tool_use 25 blocks')`)
    await capture('activity-rose-hover')
    await clickPointer(rosePoint)
    await waitUntil(title('Combined tool totals') + " && document.querySelector('[role=dialog] canvas')")
    await point('[role=dialog]','Read 10')
    await waitUntil(title('Tool outcome detail') + " && document.querySelector('[role=dialog] canvas')")
    assert.ok(await evaluate("document.querySelector('[role=dialog]').textContent.includes('Missing category')"))
    assert.equal(await evaluate("document.querySelectorAll('[role=dialog] details button').length"),0)
    await capture('activity-tool-status')
    await clickText('[role=dialog]','Back')
    await waitUntil(title('Combined tool totals'))
    await clickText('[role=dialog]','Close')
    await waitUntil(`document.activeElement === document.querySelector(${JSON.stringify(rose+' .cortex-chart')})`)
    for (const [label,first,second] of [
      ['tool_result 20','Combined tool totals','Tool outcome detail'],
      ['hook_fire 10','Combined hook totals','Hook subtypes'],
      ['hook_context 5','Combined hook totals','Hook subtypes'],
    ]) {
      await point(rose,label); await evaluate('void(window.activityOrigin=window.lastPoint)')
      await waitUntil(title(first)+" && document.querySelector('[role=dialog] canvas')")
      await point('[role=dialog]',first==='Combined tool totals'?'Read 10':'Stop 12')
      await waitUntil(title(second)+" && document.querySelector('[role=dialog] canvas')")
      await close(); await waitUntil('document.activeElement === window.activityOrigin')
    }
    operation = 'source/provider full chain and fail-closed key'
    await point(rose,'assistant 40'); await waitUntil(title('Block source counts')+" && document.querySelector('[role=dialog] canvas')")
    const requestsBefore = (await (await fetch(backend+'/fixture/requests')).json()).length
    await point('[role=dialog]','unmapped 10')
    await waitUntil("document.querySelector('[role=dialog] [data-state=unavailable]')")
    assert.equal((await (await fetch(backend+'/fixture/requests')).json()).length,requestsBefore)
    await capture('activity-provider-unavailable')
    await clickText('[role=dialog]','Back'); await waitUntil(title('Block source counts')+" && document.querySelector('[role=dialog] canvas')")
    await point('[role=dialog]','claude_code 30'); await waitUntil(title('Provider model tokens')+" && document.querySelector('[role=dialog] canvas')")
    await point('[role=dialog]','fixture-model 80'); await waitUntil(title('Model daily tokens')+" && document.querySelector('[role=dialog] canvas')")
    await point('[role=dialog]','2026-10-02 60'); await waitUntil(title('Model hourly tokens')+" && document.querySelector('[role=dialog] canvas')")
    await capture('activity-source-hourly')
    for (const parent of ['Model daily tokens','Provider model tokens','Block source counts']) {
      await clickText('[role=dialog]','Back'); await waitUntil(title(parent)+" && document.querySelector('[role=dialog] canvas')")
    }
    await close()
    operation = 'four metric actions and local dispatch detail'
    for (const [label,expected] of [['Fires','Combined hook totals'],['Context','Combined hook totals'],['Blocked','Blocked tools'],['Errors','Hook errors by event']]) {
      await evaluate(`(()=>{const button=[...document.querySelectorAll(${JSON.stringify(hooks+' td button')})].find(button=>button.getAttribute('aria-label').startsWith(${JSON.stringify(label+':')}));button.focus();window.metricOrigin=button})()`)
      await key('Enter'); await waitUntil(title(expected)+" && document.querySelector('[role=dialog] canvas')")
      if (expected==='Combined hook totals') {
        await point('[role=dialog]','Stop 12'); await waitUntil(title('Hook subtypes')+" && document.querySelector('[role=dialog] canvas')")
      }
      await capture('activity-hook-'+label.toLowerCase()); await close(); await waitUntil('document.activeElement === window.metricOrigin')
    }
    for (const row of ['fixture-excavator 10','fixture-unknown 2']) {
      const before=(await (await fetch(backend+'/fixture/requests')).json()).length
      await point(agent,row); await waitUntil(title('Agent dispatch detail'))
      assert.equal((await (await fetch(backend+'/fixture/requests')).json()).length,before)
      assert.equal(await evaluate("document.querySelectorAll('[role=dialog] canvas').length"),0)
      assert.ok(await evaluate(`document.querySelector('[role=dialog]').textContent.includes(${JSON.stringify(row.startsWith('fixture-unknown')?'Missing observation':'125000')})`))
      for (let index=0;index<5;index++) { await key('Tab'); assert.ok(await evaluate("document.querySelector('[role=dialog]').contains(document.activeElement)")) }
      await capture('activity-'+(row.startsWith('fixture-unknown')?'agent-missing':'agent-detail')); await close()
      await waitUntil('document.activeElement === window.lastPoint')
    }
    operation = 'ring pointer, raw status actions and independent missing rate'
    const gaugePoint=await pointer(gauges,'gauge')
    await command('Input.dispatchMouseEvent',{type:'mouseMoved',...gaugePoint})
    await waitUntil(`document.querySelector(${JSON.stringify(gauges+' .cortex-tooltip')})?.textContent.includes('success 80 %')`)
    await capture('activity-gauge-hover'); await clickPointer(gaugePoint)
    await waitUntil(title('Tools for outcome')+" && document.querySelector('[role=dialog] canvas')"); await capture('activity-gauge-selected'); await close()
    for (const status of ['error 20','blocked 0']) {
      await point(gauges,status); await waitUntil(title('Tools for outcome')+" && document.querySelector('[role=dialog] canvas')"); await close()
    }
    await clickText('body','Toggle missing outcome rate'); await waitUntil(plotted(gauges))
    await waitUntil(`document.querySelector(${JSON.stringify(gauges+' details')})?.textContent.includes('Missing observation')`)
    assert.equal(await chartProbe(gauges,"return chart.getModel().getSeriesByIndex(1).getData().get('rate_pct',0)"),20)
    assert.equal(await chartProbe(gauges,"return chart.getOption().series[0].progress.show"),false)
    await capture('activity-missing-rate'); await clickText('body','Toggle missing outcome rate'); await waitUntil(plotted(gauges))
    await clickText('body','Toggle unconfigured gauge slot'); await waitUntil(`document.querySelector(${JSON.stringify(gauges+' [data-state=error]')})`)
    await capture('activity-config-error'); await clickText('body','Toggle unconfigured gauge slot'); await waitUntil(plotted(gauges))
    operation = 'row detail selection and refresh regressions'
    await verifyRowDetailChart({ command, evaluate, waitUntil, capture, key, point, events, backend, evidence, chartProbe })
    operation = 'pending cancellation and range identity'
    for (const action of ['close','range']) {
      await reload(); await waitUntil(ready)
      await command('Fetch.enable',{patterns:[{urlPattern:backend+'/api/activity/tools*',requestStage:'Request'}]})
      const before=events.length
      await point(rose,'tool_use 25'); await waitUntil("document.querySelector('[role=dialog] [data-state=loading]')")
      const request=events.slice(before).findLast(event=>event.method==='Fetch.requestPaused'); assert.ok(request)
      if(action==='close') await close(); else await clickText('body','Change activity range')
      await waitUntil("!document.querySelector('[role=dialog]')")
      const deadline=performance.now()+2000
      const cancelled=()=>events.some(event=>event.method==='Network.loadingFailed'&&event.params.requestId===request.params.networkId&&event.params.canceled)
      while(!cancelled()&&performance.now()<deadline) await new Promise(resolve=>setTimeout(resolve,25))
      assert.ok(cancelled(),action+' must cancel pending branch'); await command('Fetch.disable')
    }
    operation = 'invalid aggregate cardinality'
    await command('Fetch.enable',{patterns:[{urlPattern:backend+'/api/activity/hooks*',requestStage:'Request'}]})
    const aggregateStart=events.length
    await reload()
    await waitUntil(`document.querySelector(${JSON.stringify(hooks+' [data-state=loading]')})`)
    const aggregateRequest=events.slice(aggregateStart).findLast(event=>event.method==='Fetch.requestPaused')
    assert.ok(aggregateRequest)
    await command('Fetch.fulfillRequest',{requestId:aggregateRequest.params.requestId,responseCode:200,
      responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'*'}],
      body:Buffer.from(JSON.stringify({rows:[{fires:1},{fires:2}],returned:2,complete:true})).toString('base64')})
    await command('Fetch.disable')
    await waitUntil(`document.querySelector(${JSON.stringify(hooks+' [data-state=unavailable]')})`)
    await capture('activity-invalid-aggregate')
    operation = 'stale feedback and recovery'
    await reload(); await waitUntil(ready)
    assert.ok((await fetch(backend+'/fixture/state/error')).ok); expectFailure(500)
    await evaluate("window.dispatchEvent(new Event('visibilitychange'))")
    for(const scope of Object.values(scopes)) await waitUntil(`document.querySelector(${JSON.stringify(scope+' [data-state=stale]')})`)
    assert.ok(await evaluate(plotted(rose))); await capture('activity-stale')
    assert.ok((await fetch(backend+'/fixture/state/success')).ok)
    for(const scope of Object.values(scopes)) await clickText(scope,'Retry')
    await waitUntil(ready)
    operation = 'feedback, reduced motion and exact requests'
    for(const state of ['empty','unavailable','error','partial']) {
      assert.ok((await fetch(backend+'/fixture/state/'+state)).ok)
      await reload()
      for(const scope of Object.values(scopes)) await waitUntil(`document.querySelector(${JSON.stringify(scope+' [data-state='+(state==='partial'?'unknown':state)+']')})`)
      if(state==='unavailable'||state==='error') expectFailure(state==='error'?500:404)
      await capture('activity-'+state)
    }
    assert.ok((await fetch(backend+'/fixture/state/success')).ok)
    await reload(); await waitUntil(ready)
    await command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    assert.equal(await chartProbe(gauges,'return chart.getOption().animation'),false)
    await command('Emulation.setDeviceMetricsOverride',{width:375,height:1000,deviceScaleFactor:1,mobile:false})
    await point(rose,'hook_fire 10'); await waitUntil(title('Combined hook totals')+" && document.querySelector('[role=dialog] canvas')")
    await capture('activity-drill-375-reduced'); await close()
    operation = 'activity accessibility audit'
    await evaluate(readFileSync(axeFile,'utf8'))
    const audit=await evaluate("(async()=>{const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return {violations:result.violations,incomplete:result.incomplete}})()")
    writeFileSync(paths.joinPath(evidence,'activity-axe.json'),JSON.stringify(audit,null,2))
    assert.equal(audit.violations.length,0,JSON.stringify(audit.violations))
    operation = 'contrast and forced-color inheritance'
    for (const feature of ['prefers-contrast','forced-colors']) {
      await command('Emulation.setEmulatedMedia',{features:[
        {name:'prefers-reduced-motion',value:'reduce'},
        {name:feature,value:feature==='forced-colors'?'active':'more'},
      ]})
      for (const [scope,kind] of [[rose,'rose'],[gauges,'gauge']]) {
        await waitUntil(`matchMedia(${JSON.stringify('('+feature+': '+(feature==='forced-colors'?'active':'more')+')')}).matches`)
        await evaluate(`document.querySelector(${JSON.stringify(scope)}).scrollIntoView({block:'center'})`)
        await new Promise(resolve=>setTimeout(resolve,100))
        assert.equal(await chartProbe(scope,"return chart.getOption().series[0].itemStyle.shadowBlur"),0)
        assert.equal(await chartProbe(scope,"return chart.getOption().series[0].itemStyle.opacity"),1)
        await capture('activity-'+kind+'-'+feature+'-375')
      }
    }
    const requests=await (await fetch(backend+'/fixture/requests')).json()
    const range='dateFrom=2026-09-01&dateTo=2026-10-31'
    for(const path of [
      '/api/activity/tools?'+range,'/api/activity/tool-status?'+range+'&tool_name=Read',
      '/api/activity/hook-totals?'+range,'/api/activity/hook-subtypes?'+range+'&hook_event=Stop',
      '/api/activity/sources?'+range+'&block_type=assistant',
      '/api/usage/provider-model-tokens?'+range+'&provider=anthropic',
      '/api/usage/exact-model-daily?'+range+'&exact_model=fixture-model',
      '/api/usage/exact-model-hourly?exact_model=fixture-model&bucket=2026-10-02',
      '/api/activity/blocked-tools?'+range+'&tool_status=blocked',
      '/api/activity/error-hooks?'+range+'&event_subtype=hook_non_blocking_error',
      ...['success','error','blocked'].map(status=>'/api/activity/status-tools?'+range+'&tool_status='+status),
      '/api/activity/composition?dateFrom=2026-10-01&dateTo=2026-10-31',
    ]) assert.ok(requests.includes(path),path)
    writeFileSync(paths.joinPath(evidence,'activity-requests.json'),JSON.stringify(requests,null,2))
    logger.log('Activity chart parity verified: requests='+requests.length+', evidence='+evidence,'success')
    return expectedFailures
  } catch(error) {
    throw new Error('Activity chart parity failed: operation='+operation+', backend='+backend+', evidence='+evidence+', error='+error.stack, { cause: error })
  }
}
