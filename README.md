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
