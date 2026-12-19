FROM eclipse-temurin:25-jdk AS language-server-jdk

FROM maven:3.9-eclipse-temurin-21
COPY --from=language-server-jdk /opt/java/openjdk /opt/jdtls-jdk
ENV MAVEN_CONFIG=/home/ubuntu/.m2
USER ubuntu
