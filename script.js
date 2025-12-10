// Certificate Creator - JavaScript
document.addEventListener('DOMContentLoaded', function () {
    // Form elements
    const templateNameAr = document.getElementById('templateNameAr');
    const templateNameEn = document.getElementById('templateNameEn');
    const templateTitleAr = document.getElementById('templateTitleAr');
    const templateTitleEn = document.getElementById('templateTitleEn');
    const certType = document.getElementById('certType');
    const traineeName = document.getElementById('traineeName');
    const traineeId = document.getElementById('traineeId');
    const programAr = document.getElementById('programAr');
    const programEn = document.getElementById('programEn');
    const issueDate = document.getElementById('issueDate');

    // Certificate display elements
    const certTitleAr = document.getElementById('certTitleAr');
    const certTitleEn = document.getElementById('certTitleEn');
    const traineeNameDisplay = document.getElementById('traineeNameDisplay');
    const traineeIdDisplay = document.getElementById('traineeIdDisplay');
    const programNameAr = document.getElementById('programNameAr');
    const programNameEn = document.getElementById('programNameEn');
    const issueDateDisplay = document.getElementById('issueDateDisplay');
    const formTitle = document.getElementById('formTitle');

    // Buttons
    const downloadPdf = document.getElementById('downloadPdf');
    const generateLink = document.getElementById('generateLink');
    const printBtn = document.getElementById('printBtn');
    const resetBtn = document.getElementById('resetBtn');
    const generateBtn = document.getElementById('generateBtn');

    // Certificate types mapping
    const certificateTypes = {
        'attendance': { ar: 'شهادة حضور', en: 'Attendance Certificate' },
        'completion': { ar: 'شهادة إتمام', en: 'Completion Certificate' },
        'achievement': { ar: 'شهادة إنجاز', en: 'Achievement Certificate' },
        'participation': { ar: 'شهادة مشاركة', en: 'Participation Certificate' }
    };

    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    issueDate.value = today;
    updateDateDisplay(today);

    // Real-time preview updates
    function updatePreview() {
        // Update titles
        certTitleAr.textContent = templateNameAr.value || 'شهادة حضور';
        certTitleEn.textContent = templateNameEn.value || 'Attendance Certificate';
        formTitle.textContent = templateNameAr.value || 'شهادة حضور';

        // Update trainee info
        traineeNameDisplay.textContent = traineeName.value || 'Trainee Name';
        traineeIdDisplay.textContent = traineeId.value || '____________';

        // Update program info
        programNameAr.textContent = programAr.value || '[اسم الدورة التدريبية]';
        programNameEn.textContent = programEn.value || '[Course Name]';
    }

    function updateDateDisplay(dateValue) {
        if (dateValue) {
            const date = new Date(dateValue);
            const formatted = date.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            issueDateDisplay.textContent = formatted;
        } else {
            issueDateDisplay.textContent = '____/____/________';
        }
    }

    function updateCertificateType() {
        const type = certType.value;
        const typeInfo = certificateTypes[type];
        templateNameAr.value = typeInfo.ar;
        templateNameEn.value = typeInfo.en;
        updatePreview();
    }

    // Event listeners for real-time updates
    templateNameAr.addEventListener('input', updatePreview);
    templateNameEn.addEventListener('input', updatePreview);
    templateTitleAr.addEventListener('input', updatePreview);
    templateTitleEn.addEventListener('input', updatePreview);
    traineeName.addEventListener('input', updatePreview);
    traineeId.addEventListener('input', updatePreview);
    programAr.addEventListener('input', updatePreview);
    programEn.addEventListener('input', updatePreview);
    issueDate.addEventListener('change', function () {
        updateDateDisplay(this.value);
    });
    certType.addEventListener('change', updateCertificateType);

    // Reset form
    resetBtn.addEventListener('click', function () {
        document.getElementById('certificateForm').reset();

        // Reset to defaults
        templateNameAr.value = 'شهادة حضور';
        templateNameEn.value = 'Attendance Certificate';
        templateTitleAr.value = 'عنوان النموذج';
        templateTitleEn.value = 'Template Title';
        certType.value = 'attendance';
        issueDate.value = today;

        updatePreview();
        updateDateDisplay(today);
    });

    // Generate button animation
    generateBtn.addEventListener('click', function () {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);

        // Validate required fields
        const requiredFields = [
            { field: traineeName, name: 'اسم المتدرب' },
            { field: programAr, name: 'اسم البرنامج' }
        ];

        let isValid = true;
        requiredFields.forEach(({ field, name }) => {
            if (!field.value.trim()) {
                field.style.borderColor = '#ef4444';
                isValid = false;
                setTimeout(() => {
                    field.style.borderColor = '';
                }, 2000);
            }
        });

        if (!isValid) {
            alert('يرجى ملء جميع الحقول المطلوبة');
            return;
        }

        updatePreview();

        // Show success message
        showNotification('تم تحديث الشهادة بنجاح!');
    });

    // Download PDF
    downloadPdf.addEventListener('click', async function () {
        const certificate = document.getElementById('certificate');

        // Show loading state
        this.disabled = true;
        const originalText = this.innerHTML;
        this.innerHTML = '<span class="loading">جاري التحميل...</span>';

        try {
            const canvas = await html2canvas(certificate, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff'
            });

            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a4'
            });

            const imgData = canvas.toDataURL('image/png');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            // Calculate dimensions to fit the page
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);

            const finalWidth = imgWidth * ratio * 0.9;
            const finalHeight = imgHeight * ratio * 0.9;
            const x = (pdfWidth - finalWidth) / 2;
            const y = (pdfHeight - finalHeight) / 2;

            pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);

            // Generate filename
            const traineNameValue = traineeName.value || 'certificate';
            const filename = `شهادة_${traineNameValue.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`;

            pdf.save(filename);
            showNotification('تم تحميل الشهادة بنجاح!');
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('حدث خطأ أثناء إنشاء ملف PDF');
        } finally {
            this.disabled = false;
            this.innerHTML = originalText;
        }
    });

    // Print functionality
    printBtn.addEventListener('click', function () {
        window.print();
    });

    // Generate shareable link
    generateLink.addEventListener('click', function () {
        // Collect only non-empty form data with short keys
        const data = {};
        if (templateNameAr.value && templateNameAr.value !== 'شهادة حضور') data.a = templateNameAr.value;
        if (templateNameEn.value && templateNameEn.value !== 'Attendance Certificate') data.b = templateNameEn.value;
        if (templateTitleAr.value && templateTitleAr.value !== 'عنوان النموذج') data.c = templateTitleAr.value;
        if (templateTitleEn.value && templateTitleEn.value !== 'Template Title') data.d = templateTitleEn.value;
        if (certType.value && certType.value !== 'attendance') data.e = certType.value;
        if (traineeName.value) data.f = traineeName.value;
        if (traineeId.value) data.g = traineeId.value;
        if (programAr.value) data.h = programAr.value;
        if (programEn.value) data.i = programEn.value;
        if (issueDate.value) data.j = issueDate.value;

        // Simple LZ-string style compression using URL-safe base64
        const jsonStr = JSON.stringify(data);
        const compressed = btoa(unescape(encodeURIComponent(jsonStr)))
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=+$/, '');

        // Generate URL
        const baseUrl = window.location.href.split('?')[0];
        const shareUrl = `${baseUrl}?c=${compressed}`;

        // Generate QR Code on the certificate
        generateQRCode(shareUrl);

        // Copy to clipboard
        navigator.clipboard.writeText(shareUrl).then(() => {
            showNotification('تم نسخ الرابط وإنشاء رمز QR!');
        }).catch(() => {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = shareUrl;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            showNotification('تم نسخ الرابط وإنشاء رمز QR!');
        });

        // Also show the link in a modal
        showLinkModal(shareUrl);
    });

    // Generate QR Code on the certificate
    function generateQRCode(url) {
        const qrContainer = document.getElementById('qrCode');

        // Clear any existing QR code
        qrContainer.innerHTML = '';

        // Create new QR code
        new QRCode(qrContainer, {
            text: url,
            width: 76,
            height: 76,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.L
        });
    }

    // Show link modal
    function showLinkModal(url) {
        // Create modal overlay
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            animation: fadeIn 0.2s ease;
        `;

        const modal = document.createElement('div');
        modal.style.cssText = `
            background: white;
            padding: 2rem;
            border-radius: 16px;
            max-width: 500px;
            width: 90%;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            direction: rtl;
            text-align: center;
        `;

        modal.innerHTML = `
            <div style="margin-bottom: 1.5rem;">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0d9488" stroke-width="2" style="margin: 0 auto 1rem;">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
                </svg>
                <h3 style="color: #0f766e; font-size: 1.25rem; margin-bottom: 0.5rem;">تم إنشاء الرابط بنجاح!</h3>
                <p style="color: #64748b; font-size: 0.875rem;">تم نسخ الرابط إلى الحافظة. يمكنك مشاركته مع أي شخص.</p>
            </div>
            <div style="background: #f0fdfa; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; direction: ltr; word-break: break-all; font-size: 0.75rem; color: #0f766e; max-height: 100px; overflow-y: auto;">
                ${url}
            </div>
            <button id="closeModal" style="
                background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
                color: white;
                border: none;
                padding: 0.75rem 2rem;
                border-radius: 8px;
                font-family: inherit;
                font-size: 1rem;
                font-weight: 600;
                cursor: pointer;
            ">إغلاق</button>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        // Close modal events
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.remove();
            }
        });

        modal.querySelector('#closeModal').addEventListener('click', () => {
            overlay.remove();
        });
    }

    // Load certificate data from URL parameters
    function loadFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);

        // Try new compact format first
        let certData = urlParams.get('c');
        let data = null;

        if (certData) {
            try {
                // Restore URL-safe base64 to standard base64
                const base64 = certData
                    .replace(/-/g, '+')
                    .replace(/_/g, '/');
                const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
                data = JSON.parse(decodeURIComponent(escape(atob(padded))));

                // Map short keys back to form fields
                if (data.a) templateNameAr.value = data.a;
                if (data.b) templateNameEn.value = data.b;
                if (data.c) templateTitleAr.value = data.c;
                if (data.d) templateTitleEn.value = data.d;
                if (data.e) certType.value = data.e;
                if (data.f) traineeName.value = data.f;
                if (data.g) traineeId.value = data.g;
                if (data.h) programAr.value = data.h;
                if (data.i) programEn.value = data.i;
                if (data.j) {
                    issueDate.value = data.j;
                    updateDateDisplay(data.j);
                }
            } catch (error) {
                console.error('Error loading certificate data:', error);
            }
        } else {
            // Fallback to old format for backwards compatibility
            certData = urlParams.get('cert');
            if (certData) {
                try {
                    data = JSON.parse(decodeURIComponent(atob(certData)));

                    // Fill form fields (old format)
                    if (data.tna) templateNameAr.value = data.tna;
                    if (data.tne) templateNameEn.value = data.tne;
                    if (data.tta) templateTitleAr.value = data.tta;
                    if (data.tte) templateTitleEn.value = data.tte;
                    if (data.ct) certType.value = data.ct;
                    if (data.tn) traineeName.value = data.tn;
                    if (data.ti) traineeId.value = data.ti;
                    if (data.pa) programAr.value = data.pa;
                    if (data.pe) programEn.value = data.pe;
                    if (data.id) {
                        issueDate.value = data.id;
                        updateDateDisplay(data.id);
                    }
                } catch (error) {
                    console.error('Error loading certificate data:', error);
                }
            }
        }

        if (data) {
            updatePreview();
            // Enable view-only mode
            enableViewOnlyMode();
        }
    }

    // Enable view-only mode for shared certificates
    function enableViewOnlyMode() {
        const viewOnlyContainer = document.getElementById('viewOnlyContainer');
        const viewOnlyCertificate = document.getElementById('viewOnlyCertificate');
        const certificate = document.getElementById('certificate');

        // Clone the certificate into view-only container
        const certClone = certificate.cloneNode(true);
        certClone.id = 'viewOnlyCertificateContent';
        viewOnlyCertificate.appendChild(certClone);

        // Add view-only mode class to body
        document.body.classList.add('view-only-mode');
        viewOnlyContainer.style.display = 'flex';

        // Setup view-only download button
        const viewOnlyDownload = document.getElementById('viewOnlyDownload');
        viewOnlyDownload.addEventListener('click', async function () {
            const certElement = document.getElementById('viewOnlyCertificateContent');

            this.disabled = true;
            const originalText = this.innerHTML;
            this.innerHTML = '<span>جاري التحميل...</span>';

            try {
                const canvas = await html2canvas(certElement, {
                    scale: 2,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#ffffff'
                });

                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF({
                    orientation: 'landscape',
                    unit: 'mm',
                    format: 'a4'
                });

                const imgData = canvas.toDataURL('image/png');
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();

                const imgWidth = canvas.width;
                const imgHeight = canvas.height;
                const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);

                const finalWidth = imgWidth * ratio * 0.9;
                const finalHeight = imgHeight * ratio * 0.9;
                const x = (pdfWidth - finalWidth) / 2;
                const y = (pdfHeight - finalHeight) / 2;

                pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);

                const filename = `شهادة_${new Date().getTime()}.pdf`;
                pdf.save(filename);
                showNotification('تم تحميل الشهادة بنجاح!');
            } catch (error) {
                console.error('Error generating PDF:', error);
                alert('حدث خطأ أثناء إنشاء ملف PDF');
            } finally {
                this.disabled = false;
                this.innerHTML = originalText;
            }
        });

        // Setup view-only print button
        const viewOnlyPrint = document.getElementById('viewOnlyPrint');
        viewOnlyPrint.addEventListener('click', function () {
            window.print();
        });
    }

    // Notification helper
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            font-family: 'Cairo', sans-serif;
            font-weight: 600;
            animation: slideUp 0.3s ease;
        `;
        notification.textContent = message;

        // Add animation keyframes
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideUp {
                from { opacity: 0; transform: translateX(-50%) translateY(20px); }
                to { opacity: 1; transform: translateX(-50%) translateY(0); }
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(-50%) translateY(20px)';
            notification.style.transition = 'all 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2500);
    }

    // Load from URL if present
    loadFromUrl();

    // Initialize preview
    updatePreview();
});

