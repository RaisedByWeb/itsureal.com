for (const link of document.querySelectorAll('[data-copy]')) {
  link.textContent = 'Copy this invitation';
  link.addEventListener('click', async event => {
    event.preventDefault();
    const panel = link.closest('article');
    const invitation = panel.querySelector('textarea');
    const status = panel.querySelector('output');
    try {
      await navigator.clipboard.writeText(invitation.value);
      status.textContent = 'Invitation copied.';
    } catch {
      invitation.hidden = false;
      invitation.focus();
      invitation.select();
      status.textContent = 'Select and copy the invitation above.';
    }
  });
}
