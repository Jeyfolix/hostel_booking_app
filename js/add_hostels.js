// Room Type Toggle Functionality
document.addEventListener('DOMContentLoaded', function() {
    // Room type checkbox event listeners
    document.getElementById('bedSeaterCheckbox').addEventListener('change', function() {
        toggleRoomTypeFields('bedSeater', this.checked);
    });
    
    document.getElementById('singleRoomCheckbox').addEventListener('change', function() {
        toggleRoomTypeFields('singleRoom', this.checked);
    });
    
    document.getElementById('spaciousRoomCheckbox').addEventListener('change', function() {
        toggleRoomTypeFields('spaciousRoom', this.checked);
    });
});

function toggleRoomTypeFields(roomType, isChecked) {
    const fieldsDiv = document.getElementById(roomType + 'Fields');
    const roomsInput = document.getElementById(roomType + 'Rooms');
    const priceInput = document.getElementById(roomType + 'Price');
    
    if (isChecked) {
        fieldsDiv.classList.remove('hidden');
        roomsInput.required = true;
        priceInput.required = true;
    } else {
        fieldsDiv.classList.add('hidden');
        roomsInput.required = false;
        priceInput.required = false;
        roomsInput.value = '';
        priceInput.value = '';
    }
}

// MAIN IMAGE PREVIEW
document.getElementById('mainHostelImage').addEventListener('change', function(e) {
    const preview = document.getElementById('mainImagePreview');
    const file = e.target.files[0];

    if (file) {
        // Validate file size
        if (file.size > 5 * 1024 * 1024) {
            alert('Image size should be less than 5MB');
            this.value = '';
            preview.style.display = 'none';
            return;
        }

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Please select a valid image file (JPG, PNG, GIF, WebP)');
            this.value = '';
            preview.style.display = 'none';
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
            preview.style.maxWidth = '200px';
            preview.style.maxHeight = '200px';
            preview.style.borderRadius = '5px';
            preview.style.border = '2px solid #3498db';
        }
        reader.readAsDataURL(file);
    }
});

// PAYMENT METHOD DYNAMIC FIELDS
document.getElementById('paymentMethod').addEventListener('change', function(e) {
    const paymentMethod = this.value;
    const paymentDetailsGroup = document.querySelector('.form-group:has(#paymentDetails)');
    const currentLabel = paymentDetailsGroup.querySelector('label');
    const currentInput = paymentDetailsGroup.querySelector('input');
    const currentHelpText = paymentDetailsGroup.querySelector('.form-text');

    switch(paymentMethod) {
        case 'M-Pesa':
            currentLabel.textContent = 'PayBill Details *';
            currentInput.placeholder = 'e.g., PayBill: 123456, Account: YourName';
            currentHelpText.innerHTML = 'Enter PayBill number and account name. Format: <strong>PayBill: 123456, Account: YourName</strong>';
            break;
            
        case 'Bank Transfer':
            currentLabel.textContent = 'Bank Account Details *';
            currentInput.placeholder = 'e.g., Bank: KCB, Account: 123456789, Name: YourName';
            currentHelpText.innerHTML = 'Enter bank name, account number, and account name. Format: <strong>Bank: BankName, Account: 123456789, Name: YourName</strong>';
            break;
            
        case 'Cash':
            currentLabel.textContent = 'Cash Payment Instructions *';
            currentInput.placeholder = 'e.g., Direct cash payment to landlord';
            currentHelpText.innerHTML = 'Enter cash payment instructions. Example: <strong>Direct cash payment to landlord at the hostel premises</strong>';
            break;
            
        default:
            currentLabel.textContent = 'Payment Details *';
            currentInput.placeholder = 'Enter payment details based on selected method';
            currentHelpText.textContent = 'Please select a payment method first';
    }
});

// ADDITIONAL IMAGES PREVIEW WITH COUNT - DEBUG VERSION
document.getElementById('additionalImages').addEventListener('change', function(e) {
    const previewContainer = document.getElementById('additionalPreview');
    const imageCount = document.getElementById('imageCount');
    previewContainer.innerHTML = '';
    
    const files = Array.from(this.files);
    const maxFiles = 20;
    const minFiles = 10;
    
    console.log("=== FILE SELECTION DEBUG ===");
    console.log("Total files selected:", files.length);
    
    // Track valid and invalid files with detailed reasons
    const validFiles = [];
    const invalidFiles = [];
    
    files.forEach((file, originalIndex) => {
        let invalidReason = '';
        
        // Validate file size
        if (file.size > 5 * 1024 * 1024) {
            invalidReason = `Size too large: ${(file.size / (1024 * 1024)).toFixed(2)}MB (max 5MB)`;
            invalidFiles.push({file, reason: invalidReason});
            console.log(`❌ INVALID: ${file.name} - ${invalidReason}`);
            return;
        }

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            invalidReason = `Invalid file type: ${file.type || 'Unknown'}`;
            invalidFiles.push({file, reason: invalidReason});
            console.log(`❌ INVALID: ${file.name} - ${invalidReason}`);
            return;
        }
        
        // File is valid
        console.log(`✅ VALID: ${file.name} - Size: ${(file.size / (1024 * 1024)).toFixed(2)}MB, Type: ${file.type}`);
        validFiles.push({
            file,
            originalIndex,
            validIndex: validFiles.length
        });
    });

    console.log(`📊 SUMMARY: ${validFiles.length} valid, ${invalidFiles.length} invalid out of ${files.length} total`);
    
    // Show detailed warning for invalid files
    if (invalidFiles.length > 0) {
        let invalidMessage = `${invalidFiles.length} file(s) were invalid and removed:\n\n`;
        invalidFiles.forEach((invalidFile, index) => {
            invalidMessage += `${index + 1}. ${invalidFile.file.name}\n   Reason: ${invalidFile.reason}\n\n`;
        });
        invalidMessage += `Please check:\n• File sizes must be under 5MB\n• File types must be JPG, PNG, GIF, or WebP`;
        alert(invalidMessage);
    }
    
    // Update count display
    imageCount.textContent = `${validFiles.length}/20 images selected`;
    
    // Update count color based on validation
    if (validFiles.length >= minFiles) {
        imageCount.classList.remove('warning');
        imageCount.classList.add('success');
    } else if (validFiles.length > 0) {
        imageCount.classList.add('warning');
        imageCount.classList.remove('success');
    } else {
        imageCount.classList.remove('warning', 'success');
    }
    
    // Validate file count after filtering
    if (validFiles.length < minFiles || validFiles.length > maxFiles) {
        if (validFiles.length > 0) {
            const message = `Please select between ${minFiles} and ${maxFiles} valid images.\n\nAfter validation:\n• Total selected: ${files.length}\n• Valid images: ${validFiles.length}\n• Invalid images: ${invalidFiles.length}`;
            alert(message);
        }
        return;
    }
    
    // Create previews for valid files
    console.log(`🖼️ Creating previews for ${validFiles.length} valid files`);
    
    validFiles.forEach((validFile, index) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            console.log(`✅ Preview created: ${validFile.file.name}`);
            
            const imgContainer = document.createElement('div');
            imgContainer.className = 'preview-item';
            imgContainer.title = `${validFile.file.name}\nSize: ${(validFile.file.size / (1024 * 1024)).toFixed(2)}MB\nType: ${validFile.file.type}`;
            
            const img = document.createElement('img');
            img.src = e.target.result;
            img.alt = `Additional image ${index + 1}`;
            
            const imgNumber = document.createElement('div');
            imgNumber.className = 'image-number';
            imgNumber.textContent = index + 1;
            imgNumber.style.cssText = `
                position: absolute;
                top: 2px;
                left: 2px;
                background: rgba(0,0,0,0.7);
                color: white;
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 12px;
            `;
            
            imgContainer.appendChild(img);
            imgContainer.appendChild(imgNumber);
            previewContainer.appendChild(imgContainer);
        };
        
        reader.onerror = function(error) {
            console.error(`❌ Failed to load preview: ${validFile.file.name}`, error);
        };
        
        reader.readAsDataURL(validFile.file);
    });
});

// FORM SUBMIT - UPDATED WITH ROOM TYPES
document.getElementById('hostelForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Adding Hostel...';
    submitBtn.disabled = true;

    try {
        // Collect room type data
        const roomTypes = [];
        
        // Bed Seater
        if (document.getElementById('bedSeaterCheckbox').checked) {
            const bedSeaterRooms = document.getElementById('bedSeaterRooms').value;
            const bedSeaterPrice = document.getElementById('bedSeaterPrice').value;
            
            if (!bedSeaterRooms || !bedSeaterPrice) {
                throw new Error("Please fill in both rooms available and price for Bed Seater");
            }
            
            roomTypes.push({
                type: 'Bed Seater',
                rooms_available: parseInt(bedSeaterRooms),
                price_per_semester: parseFloat(bedSeaterPrice)
            });
        }
        
        // Single Room
        if (document.getElementById('singleRoomCheckbox').checked) {
            const singleRoomRooms = document.getElementById('singleRoomRooms').value;
            const singleRoomPrice = document.getElementById('singleRoomPrice').value;
            
            if (!singleRoomRooms || !singleRoomPrice) {
                throw new Error("Please fill in both rooms available and price for Single Room");
            }
            
            roomTypes.push({
                type: 'Single Room',
                rooms_available: parseInt(singleRoomRooms),
                price_per_semester: parseFloat(singleRoomPrice)
            });
        }
        
        // Spacious Room
        if (document.getElementById('spaciousRoomCheckbox').checked) {
            const spaciousRoomRooms = document.getElementById('spaciousRoomRooms').value;
            const spaciousRoomPrice = document.getElementById('spaciousRoomPrice').value;
            
            if (!spaciousRoomRooms || !spaciousRoomPrice) {
                throw new Error("Please fill in both rooms available and price for Spacious Room");
            }
            
            roomTypes.push({
                type: 'Spacious Room',
                rooms_available: parseInt(spaciousRoomRooms),
                price_per_semester: parseFloat(spaciousRoomPrice)
            });
        }
        
        // Validate at least one room type is selected
        if (roomTypes.length === 0) {
            throw new Error("Please select at least one room type");
        }

        const hostelData = {
            name: document.getElementById('hostelName').value.trim(),
            room_types: roomTypes,
            location: document.getElementById('hostelLocation').value,
            landlordName: document.getElementById('landlordName').value.trim(),
            phone: document.getElementById('phoneNumber').value.trim(),
            paymentMethod: document.getElementById('paymentMethod').value,
            paymentDetails: document.getElementById('paymentDetails').value.trim(),
            vacancyStatus: document.getElementById('vacancyStatus').value
        };

        // Validate required fields
        const requiredFields = ['name', 'location', 'landlordName', 'phone', 'paymentMethod', 'paymentDetails'];
        for (let field of requiredFields) {
            if (!hostelData[field]) throw new Error(`Please fill in all required fields. ${field} is missing.`);
        }

        // Validate hostel name for folder creation
        if (!hostelData.name || hostelData.name.length < 2) {
            throw new Error("Please enter a valid hostel name (minimum 2 characters)");
        }

        // Validate phone number format
        const phoneRegex = /^\+?[0-9]{10,15}$/;
        if (!phoneRegex.test(hostelData.phone.replace(/\s/g, ''))) {
            throw new Error("Please enter a valid phone number (10-15 digits, can start with +)");
        }

        // Validate payment details based on payment method
        const paymentValidation = validatePaymentDetails(hostelData.paymentMethod, hostelData.paymentDetails);
        if (!paymentValidation.isValid) {
            throw new Error(paymentValidation.message);
        }

        // Validate main image
        const mainFile = document.getElementById('mainHostelImage').files[0];
        if (!mainFile) throw new Error("Please select main hostel image");

        // Get ALL files from input and filter valid ones
        const allFiles = Array.from(document.getElementById('additionalImages').files);
        const validAdditionalFiles = allFiles.filter(file => {
            if (file.size > 5 * 1024 * 1024) return false;
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (!validTypes.includes(file.type)) return false;
            return true;
        });

        const invalidAdditionalFiles = allFiles.filter(file => {
            if (file.size > 5 * 1024 * 1024) return true;
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (!validTypes.includes(file.type)) return true;
            return false;
        });

        console.log("=== FORM SUBMISSION DEBUG ===");
        console.log("All files:", allFiles.length);
        console.log("Valid files:", validAdditionalFiles.length);
        console.log("Invalid files:", invalidAdditionalFiles.length);
        console.log("Room types:", roomTypes);
        
        // Show which files are invalid in console
        invalidAdditionalFiles.forEach(file => {
            let reason = '';
            if (file.size > 5 * 1024 * 1024) {
                reason = `Size: ${(file.size / (1024 * 1024)).toFixed(2)}MB`;
            } else {
                reason = `Type: ${file.type || 'Unknown'}`;
            }
            console.log(`❌ Invalid file: ${file.name} - ${reason}`);
        });

        // Validate image counts using VALID files only
        if (validAdditionalFiles.length < 10 || validAdditionalFiles.length > 20) {
            let errorMessage = `Image Validation Failed!\n\n`;
            errorMessage += `You selected ${allFiles.length} files total.\n`;
            errorMessage += `✅ Valid images: ${validAdditionalFiles.length}\n`;
            errorMessage += `❌ Invalid images: ${invalidAdditionalFiles.length}\n\n`;
            errorMessage += `Required: 10-20 valid images\n`;
            errorMessage += `You have: ${validAdditionalFiles.length} valid images`;
            
            if (invalidAdditionalFiles.length > 0) {
                errorMessage += `\n\nInvalid files:\n`;
                invalidAdditionalFiles.slice(0, 5).forEach((file, index) => {
                    let reason = file.size > 5 * 1024 * 1024 ? 
                        `Size: ${(file.size / (1024 * 1024)).toFixed(2)}MB` : 
                        `Type: ${file.type || 'Unknown'}`;
                    errorMessage += `${index + 1}. ${file.name} - ${reason}\n`;
                });
                if (invalidAdditionalFiles.length > 5) {
                    errorMessage += `... and ${invalidAdditionalFiles.length - 5} more`;
                }
            }
            
            errorMessage += `\n\nPlease ensure all images are:\n• Under 5MB in size\n• JPG, PNG, GIF, or WebP format`;
            
            throw new Error(errorMessage);
        }

        // Read main image
        const mainReader = new FileReader();
        mainReader.onload = async function(e) {
            hostelData.mainImage = e.target.result;

            // Read additional images (only valid ones)
            hostelData.additionalImages = [];
            const readAdditionalImages = validAdditionalFiles.map(file => {
                return new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = function(ev) { 
                        resolve(ev.target.result); 
                    };
                    reader.onerror = function(err) {
                        console.error("Error reading image:", err);
                        reject(err);
                    };
                    reader.readAsDataURL(file);
                });
            });

            try {
                hostelData.additionalImages = await Promise.all(readAdditionalImages);
                console.log("✅ All valid images processed. Count:", hostelData.additionalImages.length);

                // Send to server
                await saveHostel(hostelData, submitBtn, originalText);
            } catch (error) {
                console.error("Error reading images:", error);
                throw new Error("Failed to process images. Please try again.");
            }
        }
        mainReader.readAsDataURL(mainFile);

    } catch (err) {
        console.error("Form submission error:", err);
        alert(err.message);
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// Payment details validation function
function validatePaymentDetails(paymentMethod, paymentDetails) {
    if (!paymentDetails.trim()) {
        return { isValid: false, message: "Please enter payment details" };
    }

    switch(paymentMethod) {
        case 'M-Pesa':
            // Check if it contains PayBill and Account
            if (!paymentDetails.toLowerCase().includes('paybill') || !paymentDetails.toLowerCase().includes('account')) {
                return { 
                    isValid: false, 
                    message: "For M-Pesa, please use format: 'PayBill: 123456, Account: YourName'" 
                };
            }
            break;
            
        case 'Bank Transfer':
            // Check if it contains Bank and Account
            if (!paymentDetails.toLowerCase().includes('bank') || !paymentDetails.toLowerCase().includes('account')) {
                return { 
                    isValid: false, 
                    message: "For Bank Transfer, please use format: 'Bank: BankName, Account: 123456789, Name: YourName'" 
                };
            }
            break;
            
        case 'Cash':
            // For cash, just ensure it's not empty and has reasonable length
            if (paymentDetails.length < 5) {
                return { 
                    isValid: false, 
                    message: "Please provide clear cash payment instructions" 
                };
            }
            break;
    }

    return { isValid: true, message: "Valid payment details" };
}

async function saveHostel(data, submitBtn, originalText) {
    try {
        console.log("Sending data to server...", {
            name: data.name,
            room_types: data.room_types,
            additionalImagesCount: data.additionalImages ? data.additionalImages.length : 0
        });

        const response = await fetch('../backend/add_hostel.php', {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        let result;
        try {
            result = await response.json();
        } catch (e) {
            const text = await response.text();
            console.error("NON-JSON RESPONSE:", text);
            alert("Server Error:\n" + text);
            return;
        }

        console.log("Server Response:", result);

        if (result.success) {
            let roomTypesSummary = data.room_types.map(room => 
                `${room.type}: ${room.rooms_available} rooms @ KSH ${room.price_per_semester}`
            ).join('\n');
            
            alert(`✅ Hostel "${data.name}" added successfully!\n\n🏠 Room Types:\n${roomTypesSummary}\n\n📸 Images uploaded: ${result.total_images}\n📁 Folder: ${result.hostel_folder}\n🆔 Hostel ID: ${result.hostel_id}\n💰 Payment: ${data.paymentMethod}`);
            
            document.getElementById('hostelForm').reset();
            document.getElementById('mainImagePreview').style.display = "none";
            document.getElementById('additionalPreview').innerHTML = "";
            document.getElementById('imageCount').textContent = '0/20 images selected';
            document.getElementById('imageCount').className = 'image-count';
            
            // Reset room type fields
            document.querySelectorAll('.room-type-fields').forEach(field => {
                field.classList.add('hidden');
            });
            document.querySelectorAll('.room-type-checkbox').forEach(checkbox => {
                checkbox.checked = false;
            });
            
            // Reset payment fields to default
            const paymentDetailsGroup = document.querySelector('.form-group:has(#paymentDetails)');
            const currentLabel = paymentDetailsGroup.querySelector('label');
            const currentInput = paymentDetailsGroup.querySelector('input');
            const currentHelpText = paymentDetailsGroup.querySelector('.form-text');
            
            currentLabel.textContent = 'PayBill/Till Number *';
            currentInput.placeholder = 'e.g., PayBill: 123456, Account: Hostel';
            currentHelpText.textContent = 'For M-Pesa: PayBill number and account name. For Bank: Bank name and account number. For Cash: Direct cash payment';
            
        } else {
            throw new Error(result.message);
        }

    } catch (error) {
        alert("❌ Error: " + error.message);
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

// Real-time validation for hostel name
document.getElementById('hostelName').addEventListener('input', function(e) {
    const name = e.target.value.trim();
    this.classList.remove('validation-success', 'validation-error');
    
    if (name.length > 0 && name.length < 2) {
        this.classList.add('validation-error');
    } else if (name.length >= 2) {
        this.classList.add('validation-success');
    }
});

// Real-time validation for phone number
document.getElementById('phoneNumber').addEventListener('input', function(e) {
    const phone = e.target.value.replace(/\s/g, '');
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    
    this.classList.remove('validation-success', 'validation-error');
    
    if (phone.length > 0 && !phoneRegex.test(phone)) {
        this.classList.add('validation-error');
    } else if (phoneRegex.test(phone)) {
        this.classList.add('validation-success');
    }
});

// Real-time validation for payment details based on selected method
document.getElementById('paymentDetails').addEventListener('input', function(e) {
    const paymentMethod = document.getElementById('paymentMethod').value;
    const paymentDetails = this.value.trim();
    
    this.classList.remove('validation-success', 'validation-error');
    
    if (paymentMethod && paymentDetails) {
        const validation = validatePaymentDetails(paymentMethod, paymentDetails);
        if (validation.isValid) {
            this.classList.add('validation-success');
        } else {
            this.classList.add('validation-error');
        }
    }
});

// Reset form validation styles on page load
document.addEventListener('DOMContentLoaded', function() {
    // Reset any persisted validation classes
    const validatedFields = ['hostelName', 'phoneNumber', 'paymentDetails'];
    validatedFields.forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (field) {
            field.classList.remove('validation-success', 'validation-error');
        }
    });
    
    // Reset image count display
    const imageCount = document.getElementById('imageCount');
    if (imageCount) {
        imageCount.textContent = '0/20 images selected';
        imageCount.classList.remove('warning', 'success');
    }
});
