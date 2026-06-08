docker stop enterprise-admin 2>/dev/null
docker rm enterprise-admin 2>/dev/null
docker build -t enterprise-admin-platform .
docker run -d -p 8080:80 --name enterprise-admin enterprise-admin-platform
echo 应用已启动，请访问 http://localhost:8080
