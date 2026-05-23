//smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});

//Nav Bar Scrolling
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    window.scrollY > 50 ? 
    navbar.style.backgroundColor = 'rgba(10, 10, 10, 0.98)' : 
    navbar.style.backgroundColor = 'rgba(10, 10, 10, 0.95)';
});

//SkillBar Animation
const skillBars = document.querySelectorAll('.skill-progress');

const oberserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const width = entry.target.style.width;
            entry.target.style.width = '0';
            setTimeout(() => {
                entry.target.style.width = width; 
            }, 100);
        }
    });
}, {threshold: 0.5});
skillBars.forEach(bar => {
    oberserver.observe(bar);

});

//Smooth Scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });
});
window.addEventListener('scroll', () => {
    skillBars.forEach(bar => {
        const barTop = bar.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        if (barTop < windowHeight * 0.8) {
            bar.style.width = bar.getAttribute('data-width');
        }
    });
});

