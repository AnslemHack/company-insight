function mapTypeField(obj) {
    if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
        return obj;
    }
    return Object.entries(obj).reduce((mapped, [key, value]) => {
        if (key === '@type') {
            mapped.type = value;
        }
        else if (key === '@context') {
            mapped.context = value;
        }
        else if (typeof value === 'object' && value !== null) {
            mapped[key] = mapTypeField(value);
        }
        else {
            mapped[key] = value;
        }
        return mapped;
    }, {});
}
export function getMappedJobPosting(row) {
    const { account_url = '', job_post_data = '' } = row;
    if (!account_url) {
        return null;
    }
    if (!job_post_data) {
        return null;
    }
    try {
        const parsedJobPostData = JSON.parse(job_post_data);
        const mappedJobPostData = mapTypeField(parsedJobPostData);
        if (!mappedJobPostData.title || !mappedJobPostData.description) {
            return null;
        }
        const identifierValue = mappedJobPostData.identifier?.value;
        const jobPosting = {
            account_url,
            ...(identifierValue && { identifierId: identifierValue }),
            job_post_data: mappedJobPostData,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };
        return jobPosting;
    }
    catch (error) {
        console.error('Error parsing job post data:', error);
        return null;
    }
}
//# sourceMappingURL=getMappedJobPosting.js.map