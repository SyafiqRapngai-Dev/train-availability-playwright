import 'dotenv/config'
import { test, expect } from "@playwright/test"
import { appendFileSync } from 'fs'

test.describe("Check if train slots are available", () => {
    test.beforeEach("Navigate to page", async ({ page }) => {
        await page.goto("https://shuttleonline.ktmb.com.my/Home/Shuttle", {
            waitUntil: 'networkidle'
        })
    })

    test("Check Availability", async ({ page }) => {
        const exchangeBtn = page.locator('.fa-exchange').first()
        await exchangeBtn.click()
        await page.getByRole('textbox', { name: 'Depart' }).click();
        await page.getByRole('button').nth(4).click();
        await page.getByText('2', { exact: true }).first().click();
        await page.getByText('3').nth(3).click();
        await page.getByRole('link', { name: 'OK' }).click();
        await page.locator('#PassengerCount').selectOption('2');
        await page.getByRole('button', { name: 'SEARCH' }).click();

        await page.waitForTimeout(3000)

        const requiredSeats = Number(process.env.REQUIRED_SEATS ?? 2)
        const rows = page.locator("table tbody tr")
        let hasAvailable = false
        const availableTimeslots: string[] = []

        for (let i = 0; i < 4; i++) {
            const row = rows.nth(i)
            const numOfSeatsAvailable = await row.locator('td').nth(4).textContent()
            const trimmedNumOfSeats = Number(numOfSeatsAvailable?.trim() || 0)

            if (trimmedNumOfSeats >= requiredSeats) {
                hasAvailable = true
                const timeslot = await row.locator('td').nth(1).textContent()
                availableTimeslots.push(timeslot?.trim() ?? '')
            }
        }

        const timeslotMessage = availableTimeslots.join(', ')

        if (process.env.GITHUB_OUTPUT) {
            appendFileSync(process.env.GITHUB_OUTPUT, `timeslots=${timeslotMessage}\n`)
        }

        expect(hasAvailable).toBe(true)
    })
})