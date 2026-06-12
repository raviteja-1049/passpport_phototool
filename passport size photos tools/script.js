function openTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

const imageToEdit = document.getElementById('image-to-edit');
const upload = document.getElementById('upload');
const editCanvas = document.getElementById('edit-canvas');
const sheetCanvas = document.getElementById('sheet-canvas');
const editCtx = editCanvas.getContext('2d');
const sheetCtx = sheetCanvas.getContext('2d');

let cropper;
const apiKey = "ATZUodMB3jGXJBpkXxhZykCq"; // Nee API Key

editCanvas.width = 350;
editCanvas.height = 450;

// 1. Upload & Setup Cropper
upload.addEventListener('change', (e) => {
    const reader = new FileReader();
    reader.onload = (event) => {
        imageToEdit.src = event.target.result;
        if (cropper) cropper.destroy();
        cropper = new Cropper(imageToEdit, { aspectRatio: 3.5 / 4.5, viewMode: 1 });
    };
    reader.readAsDataURL(e.target.files[0]);
});

// 2. Edit & BG Removal
document.getElementById('processBtn').addEventListener('click', async () => {
    if (!cropper) return alert("Please upload a photo!");
    
    document.getElementById('processBtn').innerText = "Processing AI...";
    const croppedCanvas = cropper.getCroppedCanvas();
    
    croppedCanvas.toBlob(async (blob) => {
        const formData = new FormData();
        formData.append('image_file', blob);
        formData.append('size', 'auto');

        const response = await fetch('https://api.remove.bg/v1.0/removebg', {
            method: 'POST',
            headers: { 'X-Api-Key': apiKey },
            body: formData
        });

        if (response.ok) {
            const resBlob = await response.blob();
            const resUrl = URL.createObjectURL(resBlob);
            const noBgImg = new Image();
            noBgImg.onload = () => {
                // Draw Blue BG and Face
                editCtx.fillStyle = "#7caceb";
                editCtx.fillRect(0, 0, editCanvas.width, editCanvas.height);
                editCtx.drawImage(noBgImg, 0, 0, 350, 450);
                document.getElementById('processBtn').innerText = "Apply Blue Background & Crop";
                
                // Automatically generate 8 photos sheet
                generateSheet();
            };
            noBgImg.src = resUrl;
        } else {
            alert("Error in AI Background Removal.");
            document.getElementById('processBtn').innerText = "Apply Blue Background & Crop";
        }
    });
});

// 3. Generate 8 Photos Sheet (4x6)
function generateSheet() {
    // 4x6 sheet dimensions at 300 DPI
    sheetCanvas.width = 1850; 
    sheetCanvas.height = 1200;

    // Background white ga nimpali
    sheetCtx.fillStyle = "white";
    sheetCtx.fillRect(0, 0, sheetCanvas.width, sheetCanvas.height);

    const pW = 413; // Passport Width
    const pH = 531; // Passport Height
    
    // Spacing calculations
    const horizontalGap = 30; // Photos madhya gap
    const verticalGap = 40;
    const startX = 40; // Left margin
    const startY = 50; // Top margin

    const editedPhoto = editCanvas;

    for (let i = 0; i < 2; i++) { // 2 Rows
        for (let j = 0; j < 2; j++) { // 4 Columns
            const x = startX + (j * (pW + horizontalGap));
            const y = startY + (i * (pH + verticalGap));

            // 1. Photo draw cheyyali
            sheetCtx.drawImage(editedPhoto, x, y, pW, pH);
            
            // 2. Prathi photo ki Border (Black color tho)
            sheetCtx.strokeStyle = "black";
            sheetCtx.lineWidth = 3; // Border thickness
            sheetCtx.strokeRect(x, y, pW, pH);
        }
    }
}

// 4. Download Sheet
document.getElementById('downloadSheetBtn').addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'passport_sheet_4x6.jpg';
    link.href = sheetCanvas.toDataURL('image/jpeg', 0.95);
    link.click();
});