import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'

// Consumer scenarios use the existing cinematic runner's CDP connection and cleanup.
export async function verifyFoundationVisuals({ command, evaluate, waitUntil, capture, events, origin, evidence, axeFile }) {
  let operation = 'capture current workspace consumers'
  const report = { consumers: [], repaint: [] }
  logger.log('Foundation visual regression requested: origin=' + origin + ', evidence=' + evidence, 'info')
  try {
    for (const width of [375, 1440]) {
      for (const [route, name, ready] of [
        ['/', 'overview', "document.querySelector('section[aria-label=Palimpsest] table')"],
        ['/palimpsest', 'palimpsest', "document.querySelector('section[aria-label=\"Adapter status\"] tbody tr')"],
        ['/examples', 'examples', "document.querySelector('table caption')?.textContent==='Status card evidence'"],
        ['/verification', 'health', "document.querySelector('[data-field=service]')"],
      ]) {
        operation = 'capture ' + name + ' at ' + width
        await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false })
        await command('Page.navigate', { url: origin + route })
        await waitUntil(ready)
        await evaluate('document.fonts.ready')
        const height = await evaluate("document.querySelector('main').scrollHeight + document.querySelector('main').getBoundingClientRect().top + 40")
        await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
        await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'))
        const surfaces = await evaluate(`[...document.querySelectorAll('.cortex-workspace__section')].map(node=>({
          title:node.getAttribute('aria-label'),contained:node.classList.contains('cortex-workspace__section--contained'),
          background:getComputedStyle(node).backgroundColor,inputs:node.querySelectorAll('input,textarea').length
        }))`)
        assert.ok(surfaces.length)
        for (const surface of surfaces) {
          const contained = ['Controls', 'Inset composer'].includes(surface.title)
          assert.equal(surface.contained, contained, JSON.stringify(surface))
          assert.equal(surface.background, contained ? 'rgb(22, 22, 31)' : 'rgba(0, 0, 0, 0)')
        }
        if (name === 'examples') {
          assert.equal(await evaluate("document.querySelector('#example-draft').value"), '')
          await evaluate("document.querySelector('#example-draft').focus()")
          await command('Input.insertText', { text: 'Surface regression draft' })
          assert.equal(await evaluate("document.querySelector('#example-draft').value"), 'Surface regression draft')
          await evaluate("[...document.querySelectorAll('button')].find(node=>node.textContent==='Clear draft').click()")
          assert.equal(await evaluate("document.querySelector('#example-draft').value"), '')
        }
        await evaluate(readFileSync(axeFile, 'utf8'))
        const axe = await evaluate("(async()=>{const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return {violations:result.violations,incomplete:result.incomplete,passes:result.passes.length}})()")
        assert.equal(axe.violations.length, 0, JSON.stringify(axe.violations))
        const contrast = await evaluate(`(() => {
          const main=document.querySelector('main'),style=getComputedStyle(main),canvas=document.createElement('canvas');
          canvas.width=canvas.height=1;const context=canvas.getContext('2d',{willReadFrequently:true});
          const paint=color=>{context.fillStyle=color;context.fillRect(0,0,1,1)};
          const rgb=()=>[...context.getImageData(0,0,1,1).data].slice(0,3);
          const luminance=rgb=>{const c=rgb.map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return c[0]*.2126+c[1]*.7152+c[2]*.0722};
          const results=[];
          for(const node of main.querySelectorAll('*')) {
            if(![...node.childNodes].some(child=>child.nodeType===Node.TEXT_NODE&&child.textContent.trim()))continue;
            if(node.closest(':disabled,[aria-disabled=true],script,style')||!node.getClientRects().length)continue;
            const css=getComputedStyle(node);if(css.visibility!=='visible')continue;
            context.clearRect(0,0,1,1);paint(style.getPropertyValue('--cortex-background'));
            paint(style.getPropertyValue('--cortex-atmosphere'));paint(style.getPropertyValue('--cortex-atmosphere'));
            const chain=[];for(let parent=node;parent&&parent!==main;parent=parent.parentElement)chain.unshift(parent);
            for(const parent of chain)paint(getComputedStyle(parent).backgroundColor);
            const background=rgb();context.clearRect(0,0,1,1);paint(css.color);const foreground=rgb();
            const a=luminance(foreground),b=luminance(background);
            results.push({text:node.textContent.trim().slice(0,90),color:css.color,background,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)});
          }
          return {method:'Actual text colors and ancestor fills over a conservative double atmosphere peak',results};
        })()`)
        assert.ok(contrast.results.length)
        assert.ok(contrast.results.every(item => item.ratio >= 4.5), JSON.stringify(contrast.results.filter(item => item.ratio < 4.5)))
        await capture('consumer-' + name + '-' + width)
        report.consumers.push({ route, width, surfaces, axe, contrast })
      }
      operation = 'verify mounted chart repaint at ' + width
      await command('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false })
      await command('Page.navigate', { url: origin + '/examples/charts' })
      await waitUntil("document.querySelector('section[aria-label=\"Cost by provider\"] canvas')")
      const library = events.findLast(event => event.method === 'Network.responseReceived' && event.params.response.url.includes('/echarts_core.js'))?.params.response.url
      assert.ok(library)
      await evaluate(`(async()=>{
        const {getInstanceByDom}=await import(${JSON.stringify(library)});
        window.repaintHost=document.querySelector('section[aria-label="Cost by provider"] .cortex-chart');
        window.repaintChart=getInstanceByDom(window.repaintHost);window.repaintCalls=0;
        const original=window.repaintChart.setTheme;
        window.repaintChart.setTheme=function(...args){window.repaintCalls++;return original.apply(this,args)};
        window.repaintSnapshot=()=>{
          const chart=window.repaintChart,model=chart.getModel(),series=model.getSeriesByIndex(0);
          const list=chart.getZr().storage.getDisplayList(true);
          return {id:chart.id,calls:window.repaintCalls,animation:chart.getOption().animation,
            dataset:JSON.stringify(chart.getOption().dataset),
            series:series.getData().getItemVisual(0,'style'),axis:model.getComponent('xAxis').get('axisLabel.color'),
            strokes:list.map(item=>item.style?.stroke).filter(Boolean),
            textFills:list.filter(item=>item.type==='tspan').map(item=>item.style.fill),
            areaOpacity:series.get('areaStyle.opacity'),halo:series.get('lineStyle.shadowBlur'),
            glyphReadability:window.chartGlyphReadability()};
        };
        window.chartGlyphReadability=()=>{
          const main=document.querySelector('main'),style=getComputedStyle(main),canvas=document.createElement('canvas');
          canvas.width=canvas.height=1;const context=canvas.getContext('2d',{willReadFrequently:true});
          const paint=color=>{context.fillStyle=color;context.fillRect(0,0,1,1)};
          const rgb=()=>[...context.getImageData(0,0,1,1).data].slice(0,3);
          const luminance=rgb=>{const c=rgb.map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return c[0]*.2126+c[1]*.7152+c[2]*.0722};
          const charts=[];
          for(const host of document.querySelectorAll('.cortex-chart')){
            const chart=getInstanceByDom(host);
            const labels=chart.getZr().storage.getDisplayList(true).filter(item=>item.type==='tspan'&&!item.ignore&&!item.invisible);
            const glyphs=labels.map(item=>{
              context.clearRect(0,0,1,1);paint(style.getPropertyValue('--cortex-background'));
              if(!matchMedia('(forced-colors: active)').matches){paint(style.getPropertyValue('--cortex-atmosphere'));paint(style.getPropertyValue('--cortex-atmosphere'));}
              const background=rgb();paint(item.style.fill);const foreground=rgb();
              const a=luminance(foreground),b=luminance(background);
              return {text:item.style.text,fill:item.style.fill,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
            });
            charts.push({label:host.getAttribute('aria-label'),glyphs});
          }
          return charts;
        };
        window.repaintHost.scrollIntoView({block:'center'});
        while(!window.repaintChart.getZr().animation.isFinished())await new Promise(resolve=>setTimeout(resolve,16));
      })()`)
      const before = await evaluate('window.repaintSnapshot()')
      assert.equal(before.areaOpacity, .32)
      assert.ok(before.halo > 0 && before.animation)
      await capture('theme-before-' + width)
      // A test-only token swap makes repaint observable rather than checking an unchanged palette.
      await evaluate("window.repaintHost.style.setProperty('--cortex-series-1','var(--cortex-series-3)');window.repaintHost.style.setProperty('--cortex-steel-bright','var(--cortex-text-primary)')")
      await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-contrast', value: 'more' }, { name: 'prefers-reduced-motion', value: 'reduce' }] })
      await waitUntil("window.repaintCalls>0 && window.repaintSnapshot().areaOpacity===0 && !window.repaintSnapshot().animation")
      await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
      const contrast = await evaluate('window.repaintSnapshot()')
      assert.equal(contrast.id, before.id)
      assert.equal(contrast.dataset, before.dataset)
      assert.notEqual(contrast.axis, before.axis)
      assert.notDeepEqual(contrast.series, before.series)
      assert.ok(contrast.textFills.includes(contrast.axis), 'Repainted axis glyph must use the new token')
      assert.ok(contrast.strokes.some(color => !before.strokes.includes(color)), 'Rendered series stroke must repaint')
      assert.equal(contrast.halo, 0)
      assert.equal(await evaluate("getComputedStyle(document.querySelector('main')).backgroundImage"), 'none')
      await capture('theme-contrast-reduced-' + width)
      await evaluate("window.repaintHost.style.removeProperty('--cortex-series-1');window.repaintHost.style.removeProperty('--cortex-steel-bright')")
      await command('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] })
      await waitUntil('window.repaintSnapshot().axis!=='+JSON.stringify(contrast.axis))
      const forced = await evaluate('window.repaintSnapshot()')
      assert.equal(forced.id, before.id)
      assert.equal(forced.dataset, before.dataset)
      assert.equal(forced.areaOpacity, 0)
      assert.equal(forced.halo, 0)
      forced.readability = await evaluate(`(() => {
        const chart=window.repaintChart,canvas=document.createElement('canvas');canvas.width=canvas.height=1;
        const context=canvas.getContext('2d',{willReadFrequently:true});
        const rgb=color=>{context.clearRect(0,0,1,1);context.fillStyle=color;context.fillRect(0,0,1,1);return [...context.getImageData(0,0,1,1).data].slice(0,3)};
        const luminance=rgb=>{const c=rgb.map(v=>{const n=v/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return c[0]*.2126+c[1]*.7152+c[2]*.0722};
        const background=rgb(getComputedStyle(document.querySelector('main')).backgroundColor);
        const ratio=color=>{const a=luminance(rgb(color)),b=luminance(background);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
        return {background,axisRatio:ratio(window.repaintSnapshot().axis),
          seriesRatios:chart.getModel().get('color').map(ratio)};
      })()`)
      assert.ok(forced.readability.axisRatio >= 4.5, JSON.stringify(forced.readability))
      assert.ok(forced.readability.seriesRatios.every(ratio => ratio >= 3), JSON.stringify(forced.readability))
      assert.ok(forced.textFills.includes(forced.axis))
      await capture('theme-forced-' + width)
      await command('Emulation.setEmulatedMedia', { features: [] })
      await waitUntil('window.repaintSnapshot().areaOpacity===.32 && window.repaintSnapshot().animation')
      const restored = await evaluate('window.repaintSnapshot()')
      assert.equal(restored.id, before.id)
      assert.equal(restored.axis, before.axis)
      assert.equal(restored.dataset, before.dataset)
      assert.deepEqual(restored.series, before.series)
      assert.ok(restored.calls >= 3)
      await capture('theme-restored-' + width)
      for (const snapshot of [before, contrast, forced, restored]) {
        assert.equal(snapshot.glyphReadability.length, 5)
        for (const chart of snapshot.glyphReadability) {
          assert.ok(chart.glyphs.length > 0, chart.label)
          assert.ok(chart.glyphs.every(glyph => glyph.ratio >= 4.5), JSON.stringify(chart))
        }
      }
      report.repaint.push({ width, before, contrast, forced, restored })
    }
    operation = 'persist regression evidence'
    writeFileSync(paths.joinPath(evidence, 'foundation-visual-audit.json'), JSON.stringify(report, null, 2))
    logger.log('Foundation visual regression verified: consumers=' + report.consumers.length + ', mounted_repaints=' + report.repaint.length + ', evidence=' + evidence, 'success')
  } catch (error) {
    throw new Error('Foundation visual regression failed: operation=' + operation + ', evidence=' + evidence +
      ', error=' + error.stack, { cause: error })
  }
}
