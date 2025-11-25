# Use official PHP 8.2 image with Apache
FROM php:8.2-apache

# Install PDO MySQL extension
RUN docker-php-ext-install pdo pdo_mysql

# Copy your entire project into the container
COPY . /var/www/html/

# Set DocumentRoot to your frondend folder
RUN sed -i 's|/var/www/html|/var/www/html/frondend|g' /etc/apache2/sites-available/000-default.conf

# Ensure proper permissions
RUN chown -R www-data:www-data /var/www/html

# Expose port 80
EXPOSE 80
