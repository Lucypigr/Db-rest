import {test,expect} from '@playwright/test';
test('desktop scene renders',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');await expect(page.getByRole('button',{name:'開始遊戲'})).toBeVisible({timeout:30000});
 await expect(page.locator('canvas')).toBeVisible();
 await page.waitForTimeout(500);
 await page.screenshot({path:'test-results/entrance.png'});
 expect(errors).toEqual([]);
});
test('mobile landscape controls',async({browser})=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const page=await context.newPage();await page.goto('/');
 await page.getByRole('button',{name:'開始遊戲'}).tap({timeout:30000});
 await expect(page.locator('#stick')).toBeVisible();await expect(page.locator('#look')).toBeVisible();
 await page.screenshot({path:'test-results/mobile.png'});await context.close();
});
