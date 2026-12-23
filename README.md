# ServiceTitan Scraper
***Last updated***: 12/16/2026

## Setup/Usage
### Installing & Building
#### Clone the repo and install dependencies
This project requires Node.js to be installed. Run the following in your bash environment:
```
$    git clone https://github.com/kezzia/ServiceTitanScraper.git
$    cd ServiceTitanScraper
$    npm install
```

### Create a Tech Names Map
Create a file called `tech-names.js` in the same folder as `package.json` with the following format
```
var TECH_NAMES_MAP = new Map([
  ['NameInServiceTitanA', 'NameInSpreadsheetA'],
  ['NameInServiceTitanB', 'NameInSpreadsheetB'],
  ...
  ['NameInServiceTitanN', 'NameInSpreadsheetN']
]);

export { TECH_NAMES_MAP };
```

#### Build the extension bundles
```
$    vite build && vite build --config vite.extractor.config.js
```

#### Load unpacked extension in Chrome
Open chrome://extensions in Google Chrome and enable Developer Mode.
Click load unpacked and select the `dist/` folder.

### Usage
1. If you have access to ServiceTitan, go to a `https://go.servicetitan.com/#/Job/Index/*` page and click on the extension icon to open the popup UI
2. Click **Copy** to copy the row and then paste it directly into the target cells in Sheets
3. If you don't have access to ServiceTitan a simple webpage you can test on is in the pipeline.
   
### Testing
You can run tests to verify data extraction behavior by running the following in your bash environment:
```
$    NODE_OPTIONS=--experimental-vm-modules npx jest
```


## Documentation
### Background

At my job I am tasked to get details about appointments the plumbers go to and enter them into the company records in Google Sheets.
It takes 5-10 minutes to find and copy all the correct information for each job, meaning that the data entry takes a while if it's a
busy day. This project is a chrome extension that scrapes ServiceTitan invoice pages for the relevant info and then outputs a formatted
row that can be pasted into the record. Several minutes of searching, copying and pasting is now condensed into two clicks!

Here's an example of a ServiceTitan job record page, which is the page where the bulk of the information is found:
<img width="1032" height="841" alt="ST-page-normal" src="https://github.com/user-attachments/assets/d68c393e-743d-4b6a-bc64-f749643d08c0" />

And here is what a Job Record looks like:
<img width="1636" height="116" alt="example job record" src="https://github.com/user-attachments/assets/f653a3fd-1c3c-425b-a9db-af5a11002e1b" />

Given the above page I can now click on the extension widget to be given the following output:
<img width="480" height="252" alt="widget" src="https://github.com/user-attachments/assets/5f5641de-b329-41a5-bee6-5ae174885d81" />

For the MVP I've prioritized copying the values of the first four columns because these take the least decision making, but the most work
(ie. correctly selecting the text, copying it, pasting in the correct cell, formatting it). Though noting whether there are photos/videos
and whether there is a price on the job would make good candidates for continuing the work.

## Implementation

Implementation of the project is simple. The copiable table row lives in popup.html and is displayed when the extension icon is clicked.
On icon click the embedded JavaScript searches the DOM for the correct elements with `Document.querySelector()` and scrapes the innerText. It
then transforms the scraped text into the correct format and supplies it to the widget. Easy as can be! 

## Going Forward

As of 12/15/2026 we now have a good MVP. Copying the job number and customer address used to take ~3 minutes because of the fiddliness of
selecting the correct text and pasting it into Sheets with proper formatting. After making this extension it now takes ~3 seconds which is
a ~98% improvement in turnaround time! 

This can be improved even further though! The main goal of this project are now as follows:
- Further reduce the number of clicks
- Reduce number of records overlooked

How can this be accomplished? Let's look at the entire Critical User Journey(CUJ). This represents the best case where zero mistakes are made
on the part of myself or the plumbers and everything is done optimally (eg. using a browser bookmark to go to Sheets instead of searching the
tabs) so the number of clicks is as low as possible.

Below is an example of the ServiceTitan Dispatch page where appointments live, for reference. 
<img width="1873" height="539" alt="stdispatchpg" src="https://github.com/user-attachments/assets/56ed83ee-8378-4fb4-a8b1-cd94dcf52bea" />

### Current CUJ
Start: Dispatch Page is open 

**For N jobs**
1. Click on each job to open the side panel ***(+1 click)***
2. Click 'Go to Job Record' to be taken to the Job Index page ***(+1 click)***
3. Click the extension button to bring up the popup containing Date, JobNumber, Customer Address, and TechName ***(+ 1 click)***
4. Click the 'Copy' button in the popup to copy the Record ***(+1 click)***
5. Click on the bookmark to go to Sheets ***(+1 click)***
6. Click on the first available cell ***(+1 click)***
7. Paste record into cell ***(+2 clicks)***
8. Click the hyperlink in Sheets to return to the Job Index Page ***(+1 click)***
9. Note whether there are photos ***(+0 clicks)***
10. Go to invoice page ***(+1 click)***
11. Note whether there is an invoice description ***(+0 clicks)***
12. Note whether customer paid by check/cash ***(+0 clicks)***
13. Click "Email" Button to start sending invoice ***(+1 click)***
14. Check inboxes we want the invoice sent to ***(+x clicks)***
15. Click "Attach files" to attach images ***(+1 click)***
16. Unselect any images that have "DNS" in the name for "Do Not Send" ***(+y clicks)***
17. Click "Send" to send invoice ***(+1 click)***
18. Click bookmark to go to Sheets again ***(+1 click)***
19. Select correct option from "Job Pictures (Y/N)" ***(+2 clicks)***
20. Select correct option from "Job Description (Y/N)" ***(+2 clicks)***
21. Select correct option from "Invoice Sent (Y/N)" ***(+2 clicks)***
22. Check the "Paid by Cash/Check" column, if applicable ***(+z clicks)***
23. Return to Dispatch page ***(+a clicks)***

```
CURRENT CLICK BENCHMARK = 20 + x + y + z + a
Where
x = number of inboxes the invoice will be sent to
y = number of images with DNS in the name
z = boolean value of "Paid by Cash/Check" column
a = boolean value of (# Records Processed < N)
```

### Ideas for Improvement
#### 1st Optimization - Complete the entire record inside the extension
Currently each entry involves going to Sheets twice (+2 clicks), manually confirming presence of
images & description (+4 clicks), whether the customer paid cash/check (+1 click) whether the invoice was sent. Instead, we make the popup stay open until we manually close it and we can fill in the additional columns inside the widget and paste the entire record at once instead of going back and forth. The cash/check checkbox can be completely automated by the scraper.

**For N jobs**
1. Click on each job to open the side panel ***(+1 click)***
2. Click 'Go to Job Record' to be taken to the Job Index page ***(+1 click)***
3. Click the extension button to bring up the popup containing Date, JobNumber, Customer Address, and TechName plus empty columns for the Yes/No fields ***(+ 1 click)***
4. Note whether there are photos (+0 clicks)
* 4.1. Click the checkbox if yes ***(+i clicks)***
5. Go to the invoice page ***(+1 click)***
6. Note whether there is an invoice description ***(+0 clicks)***
* 6.1. Click the checkbox if yes ***(+j clicks)***
7. Note whether there is a Cash/Check Payment ***(+0 clicks)***
* 6.1. Click the checkbox if yes ***(+z clicks)***
8. Click "Email" Button to start sending invoice ***(+1 click)***
9. Check inboxes we want the invoice sent to ***(+x clicks)***
10. Click "Attach files" to attach images ***(+1 click)***
11. Unselect any images that have "DNS" in the name for "Do Not Send" ***(+y clicks)***
12. Click "Send" to send invoice ***(+1 click)***
13. Fill "Invoice sent (Y/N)" field ***(+1 clicks)***
14. Click the 'Copy' button in the popup to copy the Record ***(+1 click)***
15. Close the popup ***(+1 click)***
16. Click bookmark to go to Sheets ***(+1 click)***
17. Paste record into cell ***(+2 clicks)***
18. Return to Dispatch page ***(+a clicks)***
    
```
# Of Clicks
= 12 + x + y + z + a + (i = 1) + (j = 1)
= 14 + x + y + z + a
Where
x = number of inboxes the invoice will be sent to
y = number of images with DNS in the name
a = boolean value of (# Records Processed < N)
i = boolean value for whether there are images. in the optimistic scenario this is 1
j = boolean value for whether there is a description. in the optimistic scenario this is 1

Therefore
Additional clicks saved per record from previous version = 6
```

#### 2nd Optimization - Autofill Obvious Fields
Whether the techs uploaded images on the day of the job, whether the customer paid cash/check, and whether
the invoice sent button was pressed, are things that are visible to the scraper. We can save a few
clicks by automating these.

**For N jobs**
1. Click on each job to open the side panel ***(+1 click)***
2. Click 'Go to Job Record' to be taken to the Job Index page ***(+1 click)***
3. Click the extension button to bring up the popup containing Date, JobNumber, Customer Address, and TechName plus empty columns for the Yes/No fields ***(+ 1 click)***
4. Autofill whether there are photos uploaded by techs the day of the job ***(+0 clicks)***
5. Go to the invoice page ***(+1 click)***
6. Note whether there is an invoice description ***(+0 clicks)***
* 6.1. Click the checkbox if yes ***(+j clicks)***
7. Autofill cash/check payment checkbox ***(+0 clicks)***
8. Click "Email" Button to start sending invoice ***(+1 click)***
9. Check inboxes we want the invoice sent to ***(+x clicks)***
10. Click "Attach files" to attach images ***(+1 click)***
11. Unselect any images that have "DNS" in the name for "Do Not Send" ***(+y clicks)***
12. Click "Send" to send invoice ***(+1 click)***
13. Autofill "Invoice sent (Y/N)" ***(+0 clicks)***
14. Click the 'Copy' button in the popup to copy the Record ***(+1 click)***
15. Close the popup ***(+1 click)***
16. Click bookmark to go to Sheets ***(+1 click)***
17. Paste record into cell ***(+2 clicks)***
18. Return to Dispatch page ***(+a clicks)***
    
```
No. Of Clicks = 12 + x + y + a + (j = 1) = 13 + x + y + a
Where
x = number of inboxes the invoice will be sent to
y = number of images with DNS in the name
a = boolean value of (# Records Processed < N)
j = boolean value for whether there is a description. in the optimistic scenario this is 1
# Additional clicks saved per record from previous version = 2 + z
```

### 3rd Optimization - Bundle Records for a Single Copy
Instead of going to the record, copying it and then pasting it N times, we can instead go to each record,
***add it to a version of the popup with multiple table rows*** that persists between pages and paste all
records into sheets at once.

**For N jobs**
1. Click on each job to open the side panel ***(+1 click)***
2. Click 'Go to Job Record' to be taken to the Job Index page ***(+1 click)***
3. Click the extension button to bring up the popup. At the bottom there is the active record containing Date, JobNumber, Customer Address, and TechName plus empty columns for the Yes/No fields ***(+ 1 click)***
4. Autofill whether there are photos uploaded by techs the day of the job ***(+0 clicks)***
5. Go to the invoice page ***(+1 click)***
6. Note whether there is an invoice description ***(+0 clicks)***
* 6.1. Click the checkbox if yes ***(+j clicks)***
7. Autofill cash/check payment checkbox ***(+0 clicks)***
8. Click "Email" Button to start sending invoice ***(+1 click)***
9. Check inboxes we want the invoice sent to ***(+x clicks)***
10. Click "Attach files" to attach images ***(+1 click)***
11. Unselect any images that have "DNS" in the name for "Do Not Send" ***(+y clicks)***
12. Click "Send" to send invoice ***(+1 click)***
13. Autofill "Invoice sent (Y/N)" ***(+0 clicks)***
14. Click 'Add' to add the 'active' record to the list ***(+1 click)***
15. Return to Dispatch page ***(+a clicks)***

```
# of Clicks
= 8 + x + y + a + (j = 1)
= 9 + x + y + a
# Additional clicks saved per record from previous version = 3

```
### Other optimizations
1. For each customer store the target email inboxes that were checked the last time and automatically check them every time (save x clicks in best case scenario)
2. Automatically uncheck attachments with DNS in the name (save y clicks in best case scenario)
3. Automatically open the popup on valid pages (save 2 clicks per record)

### Bottom Line
All these optimizations reduce the repeatable actions that must be performed from 20+ clicks to 9+ clicks, meaning the turnaround time will be 50% less than the MVP.

## Development
As the extension scales to persist records across pages and dynamically render table rows, the codebase is getting complex enough to require automated testing.
I'll be using Jest for my automated testing framework. Going forward I'll be upgrading to React for dynamically rendering table rows in the popup frontend and using Vite to wrap it all
up into a neat Chrome extension. Can I finish it all while I still have access to ServiceTitan? Here's hoping.
