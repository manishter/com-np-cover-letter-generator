document.addEventListener('DOMContentLoaded', function () {
    // Default the date to today and keep the footer year current
    document.getElementById('letterDate').valueAsDate = new Date();
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    document.getElementById('letterForm').addEventListener('submit', function (e) {
        e.preventDefault();
        generateCoverLetter();
    });
    document.getElementById('clearBtn').addEventListener('click', clearForm);
    document.getElementById('printBtn').addEventListener('click', printLetter);
    document.getElementById('jpgBtn').addEventListener('click', saveAsJPG);
    document.getElementById('copyBtn').addEventListener('click', copyToClipboard);
    document.getElementById('floatingBtn').addEventListener('click', scrollToTop);

    // Show/hide the back-to-top button on scroll
    const floatingBtn = document.getElementById('floatingBtn');
    window.addEventListener('scroll', function () {
        if (window.scrollY > 300) {
            floatingBtn.style.display = 'flex';
            floatingBtn.classList.add('animate__animated', 'animate__bounceIn');
        } else {
            floatingBtn.style.display = 'none';
        }
    }, { passive: true });
});

// Escape user input before it goes into HTML
function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function val(id) {
    return document.getElementById(id).value.trim();
}

function generateCoverLetter() {
    const purpose = val('purpose');
    const domainName = val('domainName').toLowerCase();
    const primaryNS = val('primaryNS');
    const secondaryNS = val('secondaryNS');
    const name = val('name');
    const address = val('address');
    const dateValue = document.getElementById('letterDate').value;
    const letterDate = (dateValue ? new Date(dateValue) : new Date()).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });

    // Highlight any missing required fields
    let missing = false;
    ['domainName', 'name', 'address'].forEach(function (id) {
        const el = document.getElementById(id);
        const empty = !el.value.trim();
        el.classList.toggle('is-invalid', empty);
        el.setAttribute('aria-invalid', empty ? 'true' : 'false');
        if (empty) missing = true;
    });
    if (missing) {
        alert('Please fill in your domain name, full name and address.');
        return;
    }

    const purposeLine = {
        Personal: 'for my personal use, based on my name',
        Business: 'for my business',
        Organization: 'for our organization'
    }[purpose] || 'for my personal use, based on my name';

    const docLine = purpose === 'Personal'
        ? 'I have provided my personal details and attached a scanned copy of my citizenship with this letter.'
        : 'I have provided the required details and attached a scanned copy of the registration certificate with this letter.';

    const d = {
        domain: escapeHTML(domainName),
        ns1: escapeHTML(primaryNS || 'N/A'),
        ns2: escapeHTML(secondaryNS || 'N/A'),
        name: escapeHTML(name),
        address: escapeHTML(address)
    };

    const coverLetter = `<div style="text-align: right; width: 100%; padding-right: 2rem; margin-bottom: 1.5rem;">Date: ${letterDate}</div>To,
The Hostmaster,
Mercantile Communications Pvt. Ltd.
Durbar Marg, Kathmandu

Subject: Request for Registration of ${d.domain}

Dear Sir/Madam,

I am writing to kindly request the registration of the domain ${d.domain} ${purposeLine}. ${docLine} I would be very grateful if you could approve my domain registration request.

Below are the details:
- Domain Name: ${d.domain}
- Primary Name Server: ${d.ns1}
- Secondary Name Server: ${d.ns2}

Thank you for your time and consideration. I look forward to hearing from you soon.

Sincerely,
${d.name}
${d.address}`;

    const output = document.getElementById('coverLetterOutput');
    output.innerHTML = coverLetter;
    output.style.display = 'block';
    document.getElementById('outputActions').hidden = false;
    setStatus('');

    output.classList.add('animate__animated', 'animate__fadeIn');
    setTimeout(function () {
        output.scrollIntoView({ behavior: 'smooth' });
    }, 300);

    const generateBtn = document.getElementById('generateBtn');
    generateBtn.classList.add('animate__animated', 'animate__pulse');
    setTimeout(function () {
        generateBtn.classList.remove('animate__animated', 'animate__pulse');
    }, 1000);

    createConfetti();
}

function printLetter() {
    const content = document.getElementById('coverLetterOutput').textContent;
    if (!content.trim()) {
        alert('Please generate the cover letter first!');
        return;
    }

    const printWindow = window.open('', '', 'width=600,height=600');
    printWindow.document.write(
        '<!DOCTYPE html><html><head><title>.com.np Cover Letter</title></head><body>' +
        '<pre style="font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">' +
        escapeHTML(content) +
        '</pre></body></html>'
    );
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
}

async function saveAsJPG() {
    const source = document.getElementById('coverLetterOutput');
    if (!source.textContent.trim()) {
        alert('Please generate the cover letter first!');
        return;
    }

    try {
        const tempDiv = document.createElement('div');
        tempDiv.style.padding = '40px';
        tempDiv.style.backgroundColor = 'white';
        tempDiv.style.maxWidth = '800px';
        tempDiv.style.margin = '0 auto';
        tempDiv.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
        tempDiv.style.lineHeight = '1.6';
        tempDiv.style.whiteSpace = 'pre-line';
        tempDiv.innerHTML = source.innerHTML; // already escaped when generated
        document.body.appendChild(tempDiv);

        const canvas = await html2canvas(tempDiv, {
            scale: 2,
            logging: false,
            useCORS: true,
            backgroundColor: '#ffffff' // JPG has no transparency
        });

        document.body.removeChild(tempDiv);

        const domain = val('domainName').replace(/[^a-z0-9.-]/gi, '') || 'domain';
        const link = document.createElement('a');
        link.download = `${domain}_cover_letter_${new Date().toISOString().slice(0, 10)}.jpg`;
        link.href = canvas.toDataURL('image/jpeg', 0.92);
        link.click();

        setStatus('JPG downloaded successfully.');
        createConfetti();
    } catch (error) {
        console.error('Error generating JPG:', error);
        alert('Error generating JPG. Please try again.');
    }
}

function copyToClipboard() {
    const content = document.getElementById('coverLetterOutput').innerText;
    if (!content.trim()) {
        alert('Please generate the cover letter first!');
        return;
    }

    navigator.clipboard.writeText(content).then(function () {
        setStatus('Letter copied to clipboard.');
    }).catch(function () {
        alert('Failed to copy text');
    });
}

function clearForm() {
    document.getElementById('letterForm').reset();
    document.querySelectorAll('.is-invalid').forEach(function (el) {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
    });
    const output = document.getElementById('coverLetterOutput');
    output.textContent = '';
    output.style.display = 'none';
    document.getElementById('outputActions').hidden = true;
    document.getElementById('letterDate').valueAsDate = new Date();
    setStatus('');
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function createConfetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#6c5ce7', '#fd79a8', '#00b894', '#fdcb6e', '#e17055'];

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.setAttribute('aria-hidden', 'true');
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = window.innerHeight + 'px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = Math.random() * 10 + 5 + 'px';
        confetti.style.height = Math.random() * 10 + 5 + 'px';
        document.body.appendChild(confetti);

        const duration = Math.random() * 3 + 2;
        confetti.style.animation = `float ${duration}s ease-out forwards`;
        setTimeout(function () { confetti.remove(); }, duration * 1000);
    }
}

function setStatus(message) {
    const el = document.getElementById('statusMsg');
    if (el) el.textContent = message;
}
