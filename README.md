# ServiceTitan Scraper
***Last updated***: 12/16/2026

## Setup/Usage
//TODO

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
17. Click bookmark to go to Sheets again ***(+1 click)***
18. Select correct option from "Job Pictures (Y/N)" ***(+2 clicks)***
19. Select correct option from "Job Description (Y/N)" ***(+2 clicks)***
20. Check the "Paid by Cash/Check" column, if applicable ***(+z clicks)***
21. Return to Dispatch page ***(+a clicks)***

```
CURRENT CLICK BENCHMARK = 17 + x + y + z + a
Where
x = number of inboxes the invoice will be sent to
y = number of images with DNS in the name
z = boolean value of "Paid by Cash/Check" column
a = boolean value of (N > 1)
```
