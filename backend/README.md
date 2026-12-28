# IPme Google backend
1. Sign in Google as servepro03@gmail.com. Create Google Sheet: IPme Subscribers.
2. Extensions > Apps Script. Paste Code.gs. Change ADMIN_KEY to a long random key. Save.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Authorize Gmail/Sheets.
4. Copy Web app URL. Give it to Stonely to set API_URL in index.html and push.
5. Approval: open Web app URL + ?key=YOUR_ADMIN_KEY, click Approve + send QR. Or set Status=approved in Sheet and run sendApprovedQRs.
Flow: register -> confirmation email + owner notice -> approve -> unique QR email. One email = one code.
