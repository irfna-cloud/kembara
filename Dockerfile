# KOBIK: laman statik (HTML, CSS, JS) dihidangkan oleh nginx.
FROM nginx:1.27-alpine
ENV PORT=10000
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY index.html asas-perniagaan.html minggu-1.html minggu-2.html minggu-3.html minggu-4.html minggu-5.html style.css script.js sw.js /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
EXPOSE 10000
