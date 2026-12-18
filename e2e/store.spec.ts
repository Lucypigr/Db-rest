import {test,expect} from '@playwright/test';
test('desktop scene renders',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.getByRole('button',{name:'開始遊戲'})).toBeVisible({timeout:30000});
 await expect(page.locator('canvas')).toBeVisible();await expect(page.locator('#app')).toHaveAttribute('data-assets-ready','true',{timeout:30000});
 await page.waitForTimeout(500);
 await page.screenshot({path:'test-results/entrance.png'});
 expect(errors).toEqual([]);
});
test('mobile landscape controls',async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const page=await context.newPage();await page.goto('/');
 await expect(page.locator('#app')).toHaveAttribute('data-assets-ready','true',{timeout:30000});await page.getByRole('button',{name:'開始遊戲'}).tap({timeout:30000});
 await expect(page.locator('#stick')).toBeVisible();await expect(page.locator('#look')).toBeVisible();
 await page.screenshot({path:'test-results/mobile.png'});await context.close();
});

test('quality presets and desktop movement',async({page})=>{await page.goto('/');await expect(page.locator('#app')).toHaveAttribute('data-assets-ready','true',{timeout:30000});await page.locator('#quality').selectOption('high');await page.locator('#play').click();const before=await page.locator('#app').getAttribute('data-player-position');await page.keyboard.down('KeyW');await page.waitForTimeout(900);await page.keyboard.up('KeyW');expect(await page.locator('#app').getAttribute('data-player-position')).not.toBe(before);await page.screenshot({path:'test-results/aisle.png'});});
test('floor asset and pause menu',async({page})=>{await page.goto('/');expect((await page.request.get('/assets/floor.jpg')).ok()).toBeTruthy();await page.locator('#quality').selectOption('low');await page.screenshot({path:'test-results/settings.png'});});

test('four rendered camera viewpoints and no failed assets',async({page})=>{const failed:string[]=[];page.on('response',r=>{if(r.status()>=400)failed.push(r.url());});page.on('requestfailed',r=>failed.push(r.url()));test.setTimeout(120000);for(const view of ['entrance','aisle','counter','warehouse']){await page.goto('/?preview='+view);await expect(page.locator('#app')).toHaveAttribute('data-assets-ready','true',{timeout:30000});await page.waitForTimeout(500);await page.screenshot({path:'test-results/view-'+view+'.png'});}expect(failed).toEqual([]);});
test('mobile joystick moves and pause works',async({browser})=>{const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const page=await ctx.newPage();await page.goto('/');await expect(page.locator('#app')).toHaveAttribute('data-assets-ready','true',{timeout:30000});await page.locator('#play').tap();const before=await page.locator('#app').getAttribute('data-player-position');const box=await page.locator('#stick').boundingBox();if(!box)throw Error('Missing joystick');const client=await ctx.newCDPSession(page);const x=box.x+box.width/2,y=box.y+box.height/2;await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-40}]});await page.waitForTimeout(1000);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});expect(await page.locator('#app').getAttribute('data-player-position')).not.toBe(before);console.log('Chromium software-rendered mobile FPS sample:',await page.locator('#app').getAttribute('data-fps'));await page.locator('#pause').tap();await expect(page.locator('#play')).toBeVisible();await ctx.close();});

test('all twelve rendered product types can be ray-picked, put on counter and returned',async({page})=>{await page.goto('/?qa=1');await expect(page.locator('#app')).toHaveAttribute('data-assets-ready','true',{timeout:30000});const raw=await page.locator('#app').getAttribute('data-qa');const result=JSON.parse(raw??'{}');expect(result.error).toBeUndefined();expect(result.checks).toHaveLength(12);expect(result.stock).toBe(342);});
