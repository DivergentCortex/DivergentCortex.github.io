import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import paths from '../../../../_modules/js/jspaths/index.js'
import logger from '../../../../_modules/js/jslogger/index.js'

export async function verifyPortalControls({ command, evaluate, waitUntil, capture, events, origin, evidence, axeFile }) {
  const report = []
  let operation = 'mount local fixture'
  const key = async (key, code, text) => {
    await command('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, ...(text ? { text } : {}) })
    // Radix roving focus schedules the next item's focus before physical key release.
    await new Promise(resolve => setTimeout(resolve, 30))
    await command('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: code })
  }
  logger.log('Portal control verification requested: evidence=' + evidence, 'info')
  try {
    // This bounded proof exercises local controls, never an existing site's API listener.
    await command('Network.setBlockedURLs', { urls: [origin + '/api/*'] })
    for (const width of [1440, 768, 375]) {
      await command('Emulation.setDeviceMetricsOverride', { width, height: 1200, deviceScaleFactor: 1, mobile: false })
      await command('Page.navigate', { url: origin + '/examples' })
      await waitUntil("document.querySelector('#example-draft')")
      const config = events.findLast(event => event.method === 'Network.responseReceived' && new URL(event.params.response.url).pathname.endsWith('/site.config.ts'))?.params.response.url
      const react = events.findLast(event => event.method === 'Network.responseReceived' && /\/react\.js(?:\?|$)/.test(event.params.response.url))?.params.response.url
      assert.ok(config && react)
      await evaluate(`(async()=>{
        const {default:config}=await import(${JSON.stringify(config)});
        const {default:React}=await import(${JSON.stringify(react)});
        config.pages=[...config.pages,{path:'/portal-controls-fixture',title:'Interactive controls',
          component:React.lazy(()=>import('/tests/pages/PortalControls.page.tsx'))}];
        history.pushState(null,'','/portal-controls-fixture');dispatchEvent(new PopStateEvent('popstate'));
      })()`)
      await waitUntil("document.querySelector('#portal-draft')")
      await evaluate('document.fonts.ready')
      operation = 'capture family states at ' + width
      const dimensions = await evaluate(`[...document.querySelectorAll('[data-icon-only]')].map(node=>({
        label:node.getAttribute('aria-label'),width:node.offsetWidth,height:node.offsetHeight
      }))`)
      assert.equal(dimensions.length, 6)
      for (const [size, height] of [['small', 32], ['medium', 40], ['large', 48]]) {
        assert.ok(await evaluate(`[...document.querySelectorAll('[data-slot=button][data-size=${size}]')].every(node=>node.offsetHeight===${height})`), 'Button size: ' + size)
      }
      assert.ok(await evaluate("document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth"))
      assert.ok(dimensions.every(item => item.label && item.width === item.height), JSON.stringify(dimensions))
      assert.equal(await evaluate("document.querySelectorAll('[data-slot=button][aria-busy=true]:disabled').length"), 6)
      assert.ok(await evaluate("document.querySelector('#portal-pending').disabled"))
      assert.ok(await evaluate("document.querySelector('#portal-readonly').readOnly && !document.querySelector('#portal-readonly').disabled"))
      assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'))
      const height = await evaluate("document.querySelector('main').scrollHeight+document.querySelector('main').getBoundingClientRect().top+40")
      await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
      await capture('portal-complete-' + width)
      await command('Emulation.setDeviceMetricsOverride', { width, height: 1200, deviceScaleFactor: 1, mobile: false })
      await command('DOM.enable')
      await command('CSS.enable')
      const document = await command('DOM.getDocument')
      const { nodeIds } = await command('DOM.querySelectorAll', { nodeId: document.root.nodeId, selector: '[data-test]' })
      const states = []
      for (const state of ['hover', 'focus-visible', 'active']) {
        for (const nodeId of nodeIds) await command('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: state === 'active' ? ['hover', 'active'] : [state] })
        await evaluate("document.querySelector('section[aria-label=\"Button family\"]').scrollIntoView({block:'start'})")
        await evaluate('new Promise(resolve=>setTimeout(resolve,300))')
        states.push({ state, values: await evaluate(`[...document.querySelectorAll('[data-test]')].map(node=>({
          variant:node.dataset.variant,outline:getComputedStyle(node).outlineColor,transform:getComputedStyle(node).transform,
          shadow:getComputedStyle(node).boxShadow,face:getComputedStyle(node.firstElementChild).backgroundImage
        }))`) })
        await capture('portal-buttons-' + state + '-' + width)
      }
      for (const nodeId of nodeIds) await command('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] })
      assert.ok(states[0].values.every(item => item.shadow !== 'none' && item.transform !== 'none'))
      assert.ok(states[1].values.find(item => item.variant === 'consequential').outline.includes('255, 158, 27'))
      assert.ok(states[1].values.find(item => item.variant === 'destructive').outline.includes('255, 143, 163'))
      operation = 'keyboard and form interaction at ' + width
      await evaluate("document.querySelector('[data-test=button-primary]').focus()")
      await key('Enter', 13, '\r')
      await waitUntil("document.querySelector('#portal-notice').textContent==='primary activated locally.'")
      await evaluate("document.querySelector('#portal-project').focus()")
      await command('Input.insertText', { text: 'Foundation' })
      await evaluate("document.querySelector('#portal-range').focus()")
      await key('ArrowRight', 39)
      assert.equal(await evaluate("document.querySelector('#portal-range').value"), '41')
      await evaluate("document.querySelector('[name=retain]').focus()")
      await key(' ', 32, ' ')
      assert.equal(await evaluate("document.querySelector('[name=retain]').checked"), false)
      await evaluate("document.querySelector('[aria-label=Notifications]').focus()")
      await key(' ', 32, ' ')
      await waitUntil("document.querySelector('[aria-label=Notifications]').getAttribute('aria-checked')==='false'")
      await evaluate("document.querySelector('[aria-label=Mode] [value=draft]').focus()")
      await key('ArrowRight', 39)
      await waitUntil("document.querySelector('[aria-label=Mode] [value=ready]').getAttribute('aria-checked')==='true'")
      await evaluate("document.querySelector('[aria-label=\"Project location\"]').focus()")
      await key('Enter', 13, '\r')
      await waitUntil("document.querySelector('[role=option]')")
      await capture('portal-select-open-' + width)
      await key('ArrowDown', 40)
      await key('Enter', 13, '\r')
      await waitUntil("document.querySelector('[aria-label=\"Project location\"]').textContent.includes('Ready')")
      assert.ok(await evaluate("document.activeElement.matches('[aria-label=\"Project location\"]')"))
      await evaluate("document.querySelector('section[aria-label=\"Complete form\"] form').requestSubmit()")
      await waitUntil("document.querySelector('#portal-notice').textContent==='Form accepted locally.'")
      await evaluate("document.querySelector('#portal-draft').focus()")
      await command('Input.insertText', { text: 'Verified steering message' })
      await capture('portal-composer-focus-' + width)
      await key('Tab', 9)
      assert.ok(await evaluate("document.activeElement.matches('[type=file]')"))
      await key('Tab', 9)
      assert.equal(await evaluate('document.activeElement.textContent'), 'Send')
      await key('Enter', 13, '\r')
      await waitUntil("document.querySelector('#portal-notice').textContent==='Verified steering message' && document.querySelector('#portal-draft').value===''")
      await evaluate("document.querySelector('#portal-readonly').focus()")
      await command('Input.insertText', { text: 'must not change' })
      assert.equal(await evaluate("document.querySelector('#portal-readonly').value"), 'Stored value')
      await evaluate("document.querySelector('#portal-project').value='';document.querySelector('section[aria-label=\"Complete form\"] form').requestSubmit()")
      assert.equal(await evaluate('document.activeElement.id'), 'portal-project')
      await capture('portal-validation-' + width)
      operation = 'accessibility and motion guards at ' + width
      await evaluate(readFileSync(axeFile, 'utf8'))
      const axe = await evaluate("(async()=>{const a=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}});return {violations:a.violations,incomplete:a.incomplete,passes:a.passes.length}})()")
      assert.equal(axe.violations.length, 0, JSON.stringify(axe.violations))
      await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-contrast', value: 'more' }] })
      await evaluate("document.querySelector('[data-test=button-primary]').focus();document.querySelector('section[aria-label=\"Button family\"]').scrollIntoView()")
      const motion = await evaluate("(()=>{const c=getComputedStyle(document.querySelector('[data-test=button-primary]'));return {transition:c.transitionDuration,animation:c.animationName,shadow:c.boxShadow}})()")
      assert.equal(motion.transition, '0s')
      assert.equal(motion.animation, 'none')
      assert.equal(motion.shadow, 'none')
      await capture('portal-reduced-contrast-' + width)
      await command('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] })
      await capture('portal-forced-colors-' + width)
      await command('Emulation.setEmulatedMedia', { features: [] })
      report.push({ width, dimensions, states, axe, motion, interactions: 'keyboard activation, range, checkbox, switch, segmented arrows, select and focus return, form validation, send, read-only PASS' })
      await command('Page.navigate', { url: origin + '/examples' })
      await waitUntil("document.querySelector('#example-draft')")
      assert.equal(await evaluate("document.querySelector('[role=listbox]')!==null"), false)
      assert.equal(await evaluate("document.querySelectorAll('section[aria-label=Controls] .cortex-button').length"), 7)
      for (const [title, name] of [['Controls', 'controls'], ['Inset composer', 'composer']]) {
        await evaluate(`document.querySelector('section[aria-label="${title}"]').scrollIntoView({block:'start'})`)
        await capture('portal-consumer-' + name + '-' + width)
      }
    }
    writeFileSync(paths.joinPath(evidence, 'portal-controls-audit.json'), JSON.stringify(report, null, 2))
    logger.log('Portal control verification passed: widths=1440/768/375, keyboard=PASS, axe_violations=0, evidence=' + evidence, 'success')
  } catch (error) {
    writeFileSync(paths.joinPath(evidence, 'portal-controls-audit.json'), JSON.stringify(report, null, 2))
    throw new Error('Portal controls failed: operation=' + operation + ', evidence=' + evidence + ', error=' + error.stack, { cause: error })
  }
}
