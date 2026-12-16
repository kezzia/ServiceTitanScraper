# ServiceTitan Scraper

## Background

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

As of 12/15/2026 we now have a good MVP. What used to take ~ 5 minutes per task now takes ~ 3 seconds. That's a 99% improvement in turnaround time! But we can improve this even further.

Below is an example of the ServiceTitan Dispatch page where appointments live. 
<img width="1873" height="539" alt="stdispatchpg" src="https://github.com/user-attachments/assets/56ed83ee-8378-4fb4-a8b1-cd94dcf52bea" />

For the next version the goal is to get all the information into the spreadsheet in the minimum number of clicks/keystrokes, starting from the Dispatch Page.

# Current CUJ
1. Open Dispatch Page 
For N jobs
2. Click on each job to open the side panel (+ 1 click)
3. Click 'Go to Job Record' to be taken to the job details page (+ 1 Click)
4. Click the extension button to see the popup (+ 1 Click)
5. Click the 'Copy' button to copy the Record (+1 Click)
6. Go to Sheets (+1 Click - Optimistically)
7. Click on the first available cell (+1 Click)
8. Paste record into cell (+1 keystroke)
9. Return to Dispatch page (+1 click - optimistically)
